-- Profiles tied 1:1 to auth.users (Supabase user-management pattern).
-- Owner-only access via RLS. Only display_name is editable by the owner.

create table public.profiles (
  id uuid not null primary key references auth.users (id) on delete cascade,
  email text not null,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- New tables are not exposed to the Data API automatically: grant explicitly.
revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to authenticated;
grant update (display_name) on table public.profiles to authenticated;
grant all on table public.profiles to service_role;

create policy "Users can view their own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Create the profile when an auth user is created. Email is copied once.
-- created_at and updated_at both default to now() in the same transaction, so they start equal.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- The database, not the app, moves updated_at forward; created_at and email stay fixed.
create function public.handle_profile_updated()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  new.created_at := old.created_at;
  new.email := old.email;
  return new;
end;
$$;

revoke execute on function public.handle_profile_updated() from public, anon, authenticated;

create trigger on_profile_updated
  before update on public.profiles
  for each row execute function public.handle_profile_updated();
