-- Remédiation Q5 : données distinctes des notes, accès individuel avec MFA.
begin;
create table if not exists public.evaluation_remediation_q5 (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 evaluation_id text not null,
 question_key text not null,
 classe text not null,
 student_id text not null,
 before_ratio numeric not null check (before_ratio between 0 and 1),
 volume text,
 masse text,
 reasoning boolean,
 confirmed_at timestamptz,
 created_at timestamptz not null default now()
);
create index if not exists evaluation_remediation_q5_scope on public.evaluation_remediation_q5(owner_id,evaluation_id,classe,question_key);
alter table public.evaluation_remediation_q5 enable row level security;
revoke all on public.evaluation_remediation_q5 from public,anon,authenticated;
grant select,insert,update,delete on public.evaluation_remediation_q5 to authenticated;
drop policy if exists remediation_q5_owner_mfa on public.evaluation_remediation_q5;
create policy remediation_q5_owner_mfa on public.evaluation_remediation_q5 for all to authenticated
using ((select auth.uid())=owner_id and (select auth.jwt()->>'aal')='aal2')
with check ((select auth.uid())=owner_id and (select auth.jwt()->>'aal')='aal2');
commit;
