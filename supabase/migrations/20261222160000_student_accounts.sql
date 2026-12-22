create table public.svt_accounts(
 student_id uuid primary key references public."Eleves"(id) on delete cascade,
 code_hash text unique not null, created_by uuid not null,
 issued_at timestamptz not null default now());
create table public.svt_sessions(
 digest text primary key, student_id uuid unique not null references public.svt_accounts on delete cascade,
 code_version text not null, expires timestamptz not null);
create table public.svt_login_limits(bucket text primary key, hits int not null, until_at timestamptz not null);
create table public.svt_activity_runs(
 student_id uuid references public."Eleves"(id) on delete cascade,
 activity text, attempt int check(attempt between 1 and 50),
 state jsonb not null, score int check(score between 0 and 20),
 revision int not null default 1, updated_at timestamptz not null default now(),
 primary key(student_id,activity,attempt));
alter table public.svt_accounts enable row level security;
alter table public.svt_sessions enable row level security;
alter table public.svt_login_limits enable row level security;
alter table public.svt_activity_runs enable row level security;
revoke all on public.svt_accounts, public.svt_sessions, public.svt_login_limits, public.svt_activity_runs from public,anon,authenticated;
grant select,insert,update,delete on public.svt_accounts, public.svt_sessions, public.svt_login_limits, public.svt_activity_runs to service_role;
create function public.svt_login_allow(k text) returns boolean language plpgsql set search_path='' as $$
declare n int;
begin
 delete from public.svt_login_limits where until_at<now();
 delete from public.svt_sessions where expires<now();
 insert into public.svt_login_limits values(k,1,now()+interval '5 minutes')
 on conflict(bucket) do update set hits=public.svt_login_limits.hits+1 returning hits into n;
 return n<=120;
end $$;
revoke all on function public.svt_login_allow(text) from public,anon,authenticated;
grant execute on function public.svt_login_allow(text) to service_role;
