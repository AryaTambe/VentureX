alter table public.profiles
  add column if not exists username text,
  add column if not exists age smallint,
  add column if not exists role text not null default 'user';

create unique index if not exists profiles_username_case_insensitive_unique
  on public.profiles (lower(username))
  where username is not null;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'profiles_username_format'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_username_format
      check (username is null or username ~ '^[a-z0-9_]{3,24}$');
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'profiles_age_range'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_age_range
      check (age is null or age between 1 and 120);
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'profiles_role_valid'
      and conrelid = 'public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_role_valid
      check (role in ('user', 'admin'));
  end if;
end;
$$;

create or replace function public.venturex_create_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  metadata jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  full_name text := btrim(coalesce(metadata ->> 'full_name', ''));
  username text := lower(btrim(coalesce(metadata ->> 'username', '')));
  phone text := btrim(coalesce(metadata ->> 'phone', ''));
  college text := btrim(coalesce(metadata ->> 'college', ''));
  course_year text := nullif(btrim(coalesce(metadata ->> 'course_year', '')), '');
  age_text text := btrim(coalesce(metadata ->> 'age', ''));
  age smallint;
begin
  if full_name = '' or phone = '' or college = '' then
    raise exception 'Required attendee profile fields are missing'
      using errcode = '23514';
  end if;

  if length(full_name) > 120 or length(phone) > 32 or length(college) > 160
    or length(coalesce(course_year, '')) > 80 then
    raise exception 'Attendee profile fields exceed their maximum lengths'
      using errcode = '23514';
  end if;

  if username !~ '^[a-z0-9_]{3,24}$' then
    raise exception 'Username must contain 3 to 24 letters, numbers, or underscores'
      using errcode = '23514';
  end if;

  if age_text !~ '^[0-9]{1,3}$' then
    raise exception 'A valid age is required'
      using errcode = '23514';
  end if;

  age := age_text::smallint;
  if age < 1 or age > 120 then
    raise exception 'Age must be between 1 and 120'
      using errcode = '23514';
  end if;

  insert into public.profiles (
    id,
    full_name,
    phone,
    college,
    course_year,
    username,
    age
  )
  values (
    new.id,
    full_name,
    phone,
    college,
    course_year,
    username,
    age
  );

  return new;
end;
$$;

drop trigger if exists venturex_on_auth_user_created on auth.users;
create trigger venturex_on_auth_user_created
  after insert on auth.users
  for each row execute function public.venturex_create_profile();
