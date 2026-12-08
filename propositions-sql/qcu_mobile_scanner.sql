-- V2 : dépôt brut par scanner dédié, correction exclusivement par professeur AAL2.
-- À tester avant déploiement. Aucun changement des politiques existantes.
-- Créer dans Auth > Users un compte scanner distinct (ne pas l'ajouter à professor_access).
-- L'association des deux UUID est à réaliser par l'administrateur SQL après installation.
begin;
create schema if not exists qcu_mobile_private;
revoke all on schema qcu_mobile_private from public, anon, authenticated;
grant usage on schema qcu_mobile_private to authenticated;

create table if not exists qcu_mobile_private.devices (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  scanner_id uuid unique not null references auth.users(id) on delete cascade,
  active_session text,
  expires_at timestamptz,
  check(owner_id <> scanner_id)
);
alter table qcu_mobile_private.devices enable row level security;
revoke all on table qcu_mobile_private.devices from public, anon, authenticated;

create table if not exists qcu_mobile_private.pending (
  id bigint generated always as identity primary key,
  owner_id uuid not null references auth.users(id) on delete cascade,
  scanner_id uuid not null references auth.users(id) on delete cascade,
  session_id text not null,
  attribution_id text not null,
  answers text[] not null,
  manual boolean not null,
  received_at timestamptz not null default now(),
  unique(owner_id, attribution_id)
);
alter table qcu_mobile_private.pending enable row level security;
revoke all on table qcu_mobile_private.pending from public, anon, authenticated;

create or replace function qcu_mobile_private.activate(p_session text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); n integer;
begin
  if u is null or coalesce(auth.jwt()->>'aal','') <> 'aal2'
     or not exists(select 1 from public.professor_access p where p.user_id=u)
  then raise exception 'Accès professeur MFA requis'; end if;
  if not exists(select 1 from public.qcu_sessions s where s.id::text=p_session and s.created_by=u)
  then raise exception 'Session invalide'; end if;
  if not exists(select 1 from public.qcu_attributions a where a.session_id::text=p_session and a.created_by=u)
     or exists(select 1 from public.qcu_attributions a where a.session_id::text=p_session and a.created_by=u group by a.eleve_id having count(*)<>1)
  then raise exception 'Rituel à sujet unique requis'; end if;
  update qcu_mobile_private.devices d set active_session=p_session, expires_at=now()+interval '2 hours'
    where d.owner_id=u and not exists(select 1 from public.professor_access p where p.user_id=d.scanner_id);
  get diagnostics n = row_count;
  if n=0 then return jsonb_build_object('status','unpaired'); end if;
  return jsonb_build_object('status','ready');
end $$;

create or replace function qcu_mobile_private.state()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); d qcu_mobile_private.devices%rowtype;
        c text; n integer; total integer;
begin
  if u is null or exists(select 1 from public.professor_access p where p.user_id=u)
  then raise exception 'Compte scanner dédié requis'; end if;
  select * into d from qcu_mobile_private.devices x where x.scanner_id=u;
  if not found or not exists(select 1 from public.professor_access p where p.user_id=d.owner_id)
  then raise exception 'Compte scanner non associé'; end if;
  if d.active_session is null or d.expires_at is null or d.expires_at<=now() then return jsonb_build_object('status','waiting'); end if;
  select s.classe into c from public.qcu_sessions s where s.id::text=d.active_session and s.created_by=d.owner_id;
  if not found then return jsonb_build_object('status','waiting'); end if;
  select count(*) filter(where a.statut='corrige' or (a.statut='attribue' and exists(select 1 from qcu_mobile_private.pending p where p.owner_id=d.owner_id and p.attribution_id=a.id::text))), count(*) filter(where a.statut in ('corrige','attribue'))
    into n,total from public.qcu_attributions a where a.session_id::text=d.active_session and a.created_by=d.owner_id;
  return jsonb_build_object('status','ready','session',d.active_session,'classe',c,'done',n,'total',total);
end $$;

create or replace function qcu_mobile_private.submit(p_session text,p_student text,p_answers text[],p_manual boolean)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); d qcu_mobile_private.devices%rowtype;
        a public.qcu_attributions%rowtype; n integer;
begin
  if u is null or exists(select 1 from public.professor_access p where p.user_id=u)
  then raise exception 'Compte scanner dédié requis'; end if;
  select * into d from qcu_mobile_private.devices x where x.scanner_id=u for update;
  if not found or not exists(select 1 from public.professor_access p where p.user_id=d.owner_id)
  then raise exception 'Compte scanner non associé'; end if;
  if d.active_session is null or d.active_session is distinct from p_session or d.expires_at is null or d.expires_at<=now()
  then raise exception 'Rituel terminé ou changé. Actualise le scanner.'; end if;
  if p_manual is null or p_answers is null or cardinality(p_answers)<>5 or array_ndims(p_answers)<>1 or array_lower(p_answers,1)<>1
     or exists(select 1 from unnest(p_answers) v where v is null or v not in ('','A','B','C','D') or (not p_manual and v=''))
  then raise exception 'Cinq réponses valides requises'; end if;
  if (select count(*) from public.qcu_attributions x where x.session_id::text=p_session and x.eleve_id::text=p_student and x.created_by=d.owner_id)<>1
  then raise exception 'Carte non attribuée à ce rituel'; end if;
  select x.* into a from public.qcu_attributions x
    join public.qcu_sessions s on s.id=x.session_id and s.created_by=d.owner_id
    join public.qcu_sujets sub on sub.id=x.sujet_id and sub.session_id=s.id and sub.created_by=d.owner_id
    where x.session_id::text=p_session and x.eleve_id::text=p_student and x.created_by=d.owner_id for update of x;
  if not found then raise exception 'Attribution invalide'; end if;
  if a.statut='corrige' then return qcu_mobile_private.state() || jsonb_build_object('status','duplicate'); end if;
  if a.statut is distinct from 'attribue' then raise exception 'Élève absent ou attribution inactive'; end if;
  if exists(select 1 from public.qcu_reponses x where x.attribution_id=a.id)
  then raise exception 'Réponses déjà présentes : vérifier sur ordinateur'; end if;
  insert into qcu_mobile_private.pending(owner_id,scanner_id,session_id,attribution_id,answers,manual)
  values(d.owner_id,u,p_session,a.id::text,p_answers,p_manual)
  on conflict(owner_id,attribution_id) do nothing;
  get diagnostics n = row_count;
  return qcu_mobile_private.state() || jsonb_build_object('status',case when n=1 then 'saved' else 'duplicate' end);
end $$;

-- La correction est effectuée uniquement par une session professeur authentifiée AAL2.
-- Aucun changement de JWT, aucun contournement du trigger qcu_verifier_relations.
create or replace function qcu_mobile_private.drain(p_session text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid(); p qcu_mobile_private.pending%rowtype;
        a public.qcu_attributions%rowtype; q public.qcu_sujet_questions%rowtype;
        r public.qcu_reponses%rowtype; i integer; answer text;
        imported integer:=0; skipped integer:=0; blocked integer:=0; remaining integer;
begin
  if u is null or coalesce(auth.jwt()->>'aal','') <> 'aal2'
     or not exists(select 1 from public.professor_access pa where pa.user_id=u)
  then raise exception 'Accès professeur MFA requis'; end if;
  if not exists(select 1 from public.qcu_sessions s where s.id::text=p_session and s.created_by=u)
  then raise exception 'Session invalide'; end if;
  for p in select x.* from qcu_mobile_private.pending x
    where x.owner_id=u and x.session_id=p_session order by x.id limit 100 for update skip locked
  loop
    begin
      select x.* into a from public.qcu_attributions x
      join public.qcu_sessions s on s.id=x.session_id and s.created_by=u
      join public.qcu_sujets sub on sub.id=x.sujet_id and sub.session_id=s.id and sub.created_by=u
      where x.id::text=p.attribution_id and x.session_id::text=p_session and x.created_by=u
      for update of x;
      if not found or a.statut is distinct from 'attribue' then
        -- Ne pas effacer une réponse en attente sans signalement.
        blocked:=blocked+1; continue;
      end if;
      if exists(select 1 from public.qcu_reponses x where x.attribution_id=a.id)
      then blocked:=blocked+1; continue; end if;
      i:=0;
      for q in select x.* from public.qcu_sujet_questions x where x.sujet_id=a.sujet_id and x.created_by=u order by x.position loop
        i:=i+1;
        if i>5 or q.position is distinct from i or q.correct_option_snapshot is null or q.correct_option_snapshot not in ('A','B','C','D')
        then raise exception 'Corrigé incomplet ou invalide'; end if;
        answer:=p.answers[i];
        r:=jsonb_populate_record(null::public.qcu_reponses,jsonb_build_object(
          'created_by',u,'attribution_id',a.id,'sujet_id',a.sujet_id,'sujet_question_id',q.id,
          'selected_options',case when answer='' then '[]'::jsonb else jsonb_build_array(answer) end,
          'statut',case when answer='' then 'sans_reponse' when answer=q.correct_option_snapshot then 'correct' else 'incorrect' end,
          'is_correct',case when answer='' then null else answer=q.correct_option_snapshot end,
          'verification_manuelle',p.manual,'reviewed_by',case when p.manual then p.scanner_id else null end,
          'reviewed_at',case when p.manual then p.received_at else null end));
        insert into public.qcu_reponses(created_by,attribution_id,sujet_id,sujet_question_id,scan_id,selected_options,statut,is_correct,verification_manuelle,reviewed_by,reviewed_at)
        values(r.created_by,r.attribution_id,r.sujet_id,r.sujet_question_id,null,r.selected_options,r.statut,r.is_correct,r.verification_manuelle,r.reviewed_by,r.reviewed_at);
      end loop;
      if i<>5 then raise exception 'Corrigé incomplet'; end if;
      update public.qcu_attributions set statut='corrige' where id=a.id and statut='attribue';
      if not found then raise exception 'Attribution modifiée'; end if;
      delete from qcu_mobile_private.pending x where x.id=p.id;
      imported:=imported+1;
    exception when others then
      -- Le sous-bloc annule tout enregistrement partiel et conserve le dépôt.
      blocked:=blocked+1;
    end;
  end loop;
  select count(*) into remaining from qcu_mobile_private.pending x where x.owner_id=u and x.session_id=p_session;
  return jsonb_build_object('imported',imported,'blocked',blocked,'remaining',remaining);
end $$;

create or replace function qcu_mobile_private.finish(p_session text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare u uuid := auth.uid();
begin
  if u is null or exists(select 1 from public.professor_access p where p.user_id=u)
  then raise exception 'Compte scanner dédié requis'; end if;
  update qcu_mobile_private.devices set active_session=null, expires_at=null
    where scanner_id=u and active_session=p_session;
  return jsonb_build_object('status','waiting');
end $$;

-- Façades invoker exposées par PostgREST ; les fonctions privilégiées restent dans un schéma privé.
create or replace function public.qcu_mobile_activate(p_session text)
returns jsonb language sql security invoker set search_path='' as $$select qcu_mobile_private.activate(p_session)$$;
create or replace function public.qcu_mobile_state()
returns jsonb language sql security invoker set search_path='' as $$select qcu_mobile_private.state()$$;
create or replace function public.qcu_mobile_submit(p_session text,p_student text,p_answers text[],p_manual boolean)
returns jsonb language sql security invoker set search_path='' as $$select qcu_mobile_private.submit(p_session,p_student,p_answers,p_manual)$$;
create or replace function public.qcu_mobile_finish(p_session text)
returns jsonb language sql security invoker set search_path='' as $$select qcu_mobile_private.finish(p_session)$$;

create or replace function public.qcu_mobile_drain(p_session text)
returns jsonb language sql security invoker set search_path='' as $function$ SELECT qcu_mobile_private.drain(p_session); $function$;

revoke all on function qcu_mobile_private.drain(text),public.qcu_mobile_drain(text) from public, anon, authenticated;
grant execute on function qcu_mobile_private.drain(text),public.qcu_mobile_drain(text) to authenticated;

revoke all on function qcu_mobile_private.activate(text),qcu_mobile_private.state(),qcu_mobile_private.submit(text,text,text[],boolean),qcu_mobile_private.finish(text),
public.qcu_mobile_activate(text),public.qcu_mobile_state(),public.qcu_mobile_submit(text,text,text[],boolean),public.qcu_mobile_finish(text) from public, anon, authenticated;
grant execute on function qcu_mobile_private.activate(text),qcu_mobile_private.state(),qcu_mobile_private.submit(text,text,text[],boolean),qcu_mobile_private.finish(text),
public.qcu_mobile_activate(text),public.qcu_mobile_state(),public.qcu_mobile_submit(text,text,text[],boolean),public.qcu_mobile_finish(text) to authenticated;
commit;

-- Association (remplacer les UUID localement ; ne pas communiquer les mots de passe) :
-- insert into qcu_mobile_private.devices(owner_id,scanner_id)
-- values ('UUID_PROFESSEUR','UUID_COMPTE_SCANNER');
-- Vérifier qu'aucune ligne de professor_access ne correspond au compte scanner.
-- Révocation immédiate : delete from qcu_mobile_private.devices where owner_id='UUID_PROFESSEUR';
