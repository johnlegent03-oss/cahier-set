-- À exécuter dans Supabase SQL Editor. Aucun changement aux notes initiales.
begin;
create table if not exists public.evaluation_remediation_plans (
 owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 group_key text not null,
 scope text not null,
 payload jsonb not null check (jsonb_typeof(payload)='object'),
 updated_at timestamptz not null default now(),
 primary key(owner_id,group_key,scope)
);
alter table public.evaluation_remediation_plans enable row level security;
revoke all on public.evaluation_remediation_plans from public,anon,authenticated;
grant select,insert,update,delete on public.evaluation_remediation_plans to authenticated;
drop policy if exists remediation_plans_owner_mfa on public.evaluation_remediation_plans;
create policy remediation_plans_owner_mfa on public.evaluation_remediation_plans for all to authenticated
using ((select auth.uid())=owner_id and (select auth.jwt()->>'aal')='aal2')
with check ((select auth.uid())=owner_id and (select auth.jwt()->>'aal')='aal2');
commit;
