alter table public.profiles
  add column if not exists onboarding_completed_at timestamptz,
  add column if not exists last_seen_release_id text;

alter table public.workspace_records drop constraint if exists workspace_records_kind_check;
alter table public.workspace_records add constraint workspace_records_kind_check
  check (kind in ('routine','fitness','progress','colour','hair','skin','haircare','settings','assistant'));

-- Existing accounts should continue to their dashboard. New accounts get a
-- profile row from the auth trigger with a null onboarding timestamp.
insert into public.profiles (user_id, display_name, onboarding_completed_at)
select
  u.id,
  coalesce(nullif(u.raw_user_meta_data->>'display_name', ''), nullif(u.raw_user_meta_data->>'full_name', ''), nullif(u.raw_user_meta_data->>'name', '')),
  now()
from auth.users u
on conflict (user_id) do update
set onboarding_completed_at = coalesce(public.profiles.onboarding_completed_at, now());

create or replace function public.handle_new_personalos_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (user_id, display_name)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data->>'display_name', ''), nullif(new.raw_user_meta_data->>'full_name', ''), nullif(new.raw_user_meta_data->>'name', ''))
  )
  on conflict (user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_personalos_auth_user_created on auth.users;
create trigger on_personalos_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_personalos_user();
