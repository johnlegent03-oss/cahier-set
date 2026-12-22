create table public.svt_activity_settings (
  classe text not null,
  activity text not null,
  enabled boolean not null,
  updated_at timestamptz not null default now(),
  primary key (classe,activity)
);
alter table public.svt_activity_settings enable row level security;
revoke all on public.svt_activity_settings from public, anon, authenticated;
grant select,insert,update on public.svt_activity_settings to service_role;