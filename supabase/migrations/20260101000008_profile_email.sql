-- =====================================================================
-- Healthy Pets, migration 8: keep each staff member's email on their profile
-- (so the admin "Users" page can show who is who without needing the secret key).
-- Profiles are only readable by the person themself and by admins (see migration 4).
-- =====================================================================
alter table public.profiles add column if not exists email text;

update public.profiles p set email = u.email from auth.users u where u.id = p.id and p.email is null;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, nullif(left(new.raw_user_meta_data ->> 'full_name', 120), ''), new.email)
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

create or replace function public.sync_profile_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles set email = new.email where id = new.id;
  return new;
end;
$$;

create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row
  when (old.email is distinct from new.email)
  execute function public.sync_profile_email();
