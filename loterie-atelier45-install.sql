-- Nouvelle remise indépendante : aucune ancienne production modifiée.
begin;
alter table public.loterie_genetique_copies
  add column if not exists atelier45_reponses jsonb,
  add column if not exists atelier45_submitted_at timestamptz;
-- Réutilise les droits professeur et les codes déjà en place.
-- Pas de nouvelle politique de lecture anonyme.
create schema if not exists loterie_atelier45_private;
revoke all on schema loterie_atelier45_private from public;
grant usage on schema loterie_atelier45_private to anon, authenticated;
create or replace function loterie_atelier45_private.submit(p_code text,p_prenom text,p_reponses jsonb)
returns text language plpgsql security definer set search_path = '' as $$
declare
  fiche public.loterie_genetique_copies%rowtype;
begin
  if p_code is null or p_prenom is null or length(p_code) not between 4 and 80 or length(p_prenom) not between 1 and 80 then
    return 'invalid';
  end if;
  -- Code individuel + prénom constituent l'autorisation de dépôt, pas de consultation.
  begin
    select * into strict fiche from public.loterie_genetique_copies
    where lower(code::text) = lower(btrim(p_code))
      and lower(btrim(prenom)) = lower(btrim(p_prenom))
      and classe in ('3e2','3e3')
    for update;
  exception when no_data_found or too_many_rows then
    return 'invalid';
  end;
  if p_reponses is null then
    return case when fiche.atelier45_submitted_at is null then 'ready' else 'already' end;
  end if;
  if jsonb_typeof(p_reponses) is distinct from 'object'
    or p_reponses->>'activite' is distinct from 'loterie-genetique-ateliers-v2'
    or coalesce(p_reponses->>'parcours','') not in ('1','2','3','4')
    or jsonb_typeof(p_reponses->'reponses') is distinct from 'object'
    or octet_length(p_reponses::text) > 25000 then
    return 'invalid';
  end if;
  if fiche.atelier45_submitted_at is not null then
    return case when fiche.atelier45_reponses = p_reponses then 'received' else 'already' end;
  end if;
  update public.loterie_genetique_copies
    set atelier45_reponses=p_reponses, atelier45_submitted_at=now()
    where id=fiche.id and atelier45_submitted_at is null;
  if found then return 'received'; end if;
  return 'already';
end;
$$;
revoke all on function loterie_atelier45_private.submit(text,text,jsonb) from public;
grant execute on function loterie_atelier45_private.submit(text,text,jsonb) to anon, authenticated;
create or replace function public.loterie_atelier45_submit(p_code text,p_prenom text,p_reponses jsonb)
returns text language sql security invoker set search_path = '' as $$
  select loterie_atelier45_private.submit(p_code,p_prenom,p_reponses);
$$;
revoke all on function public.loterie_atelier45_submit(text,text,jsonb) from public;
grant execute on function public.loterie_atelier45_submit(text,text,jsonb) to anon, authenticated;
notify pgrst, 'reload schema';
commit;
-- Test sans toucher aux productions : doit renvoyer invalid.
select public.loterie_atelier45_submit('code-inexistant-test','Test',null) as verification;
