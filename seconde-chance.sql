-- Seconde chance : sujets accessibles uniquement par lien individuel temporaire.
-- Aucune donnée nominative ni corrigé dans les tables accessibles aux élèves.
begin;
create table if not exists public.svt_sc_tasks (
 token uuid primary key default gen_random_uuid(),
 owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 expires_at timestamptz not null,
 subject jsonb not null check(jsonb_typeof(subject)='array' and jsonb_array_length(subject) between 1 and 60)
);
create table if not exists public.svt_sc_submissions (
 token uuid primary key references public.svt_sc_tasks(token) on delete cascade,
 answers jsonb not null check(jsonb_typeof(answers)='object' and octet_length(answers::text)<=20000),
 submitted_at timestamptz not null default now()
);
alter table public.svt_sc_tasks enable row level security;
alter table public.svt_sc_submissions enable row level security;
revoke all on public.svt_sc_tasks,public.svt_sc_submissions from public,anon,authenticated;
grant select,insert,update,delete on public.svt_sc_tasks to authenticated;
grant select(subject,token) on public.svt_sc_tasks to anon;
grant select,delete on public.svt_sc_submissions to authenticated;
grant insert(token,answers) on public.svt_sc_submissions to anon;
drop policy if exists sc_teacher_tasks on public.svt_sc_tasks;
create policy sc_teacher_tasks on public.svt_sc_tasks for all to authenticated
using (owner_id=(select auth.uid()) and (select auth.jwt()->>'aal')='aal2')
with check (owner_id=(select auth.uid()) and (select auth.jwt()->>'aal')='aal2');
drop policy if exists sc_student_task on public.svt_sc_tasks;
create policy sc_student_task on public.svt_sc_tasks for select to anon
using (expires_at>now() and token::text=(coalesce(nullif(current_setting('request.headers',true),''),'{}')::jsonb->>'x-svt-attempt'));
drop policy if exists sc_teacher_submissions on public.svt_sc_submissions;
create policy sc_teacher_submissions on public.svt_sc_submissions for select to authenticated
using (exists(select 1 from public.svt_sc_tasks t where t.token=svt_sc_submissions.token and t.owner_id=(select auth.uid()) and (select auth.jwt()->>'aal')='aal2'));
drop policy if exists sc_teacher_delete_submissions on public.svt_sc_submissions;
create policy sc_teacher_delete_submissions on public.svt_sc_submissions for delete to authenticated
using (exists(select 1 from public.svt_sc_tasks t where t.token=svt_sc_submissions.token and t.owner_id=(select auth.uid()) and (select auth.jwt()->>'aal')='aal2'));
drop policy if exists sc_student_submit on public.svt_sc_submissions;
create policy sc_student_submit on public.svt_sc_submissions for insert to anon
with check (token::text=(coalesce(nullif(current_setting('request.headers',true),''),'{}')::jsonb->>'x-svt-attempt') and exists(select 1 from public.svt_sc_tasks t where t.token=svt_sc_submissions.token));
commit;
