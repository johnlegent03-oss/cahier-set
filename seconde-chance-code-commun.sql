-- Installer après seconde-chance.sql. Compatible avec les séries existantes.
begin;
alter table public.svt_sc_tasks add column if not exists access_code text;
create unique index if not exists svt_sc_tasks_access_code_unique on public.svt_sc_tasks(access_code) where access_code is not null;
drop policy if exists sc_student_task on public.svt_sc_tasks;
create policy sc_student_task on public.svt_sc_tasks for select to anon
using (
 expires_at > now() and (
 token::text = (coalesce(nullif(current_setting('request.headers',true),''),'{}')::jsonb->>'x-client-info')
 or (access_code is not null and access_code = (coalesce(nullif(current_setting('request.headers',true),''),'{}')::jsonb->>'x-client-info'))
 )
);
-- Aucune permission de lecture de la colonne access_code pour anon.
-- Le dépôt reste autorisé uniquement avec le jeton UUID obtenu après connexion.
notify pgrst, 'reload schema';
commit;
