-- À exécuter une fois dans Supabase SQL Editor.
begin;
create table if not exists public.qcu_seating_plans (
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  classe text not null check (length(btrim(classe)) between 1 and 150),
  plan jsonb not null check (jsonb_typeof(plan) = 'object'
    and plan ? 'rows' and plan ? 'cols' and plan ? 'seats'
    and jsonb_typeof(plan->'seats') = 'array'),
  updated_at timestamptz not null default now(),
  primary key (owner_id, classe)
);
alter table public.qcu_seating_plans enable row level security;
revoke all on public.qcu_seating_plans from public, anon, authenticated;
grant select, insert, update on public.qcu_seating_plans to authenticated;
drop policy if exists qcu_seating_plans_owner_mfa on public.qcu_seating_plans;
create policy qcu_seating_plans_owner_mfa on public.qcu_seating_plans
for all to authenticated
using ((select auth.uid()) = owner_id and (select auth.jwt()->>'aal') = 'aal2')
with check ((select auth.uid()) = owner_id and (select auth.jwt()->>'aal') = 'aal2');
commit;
