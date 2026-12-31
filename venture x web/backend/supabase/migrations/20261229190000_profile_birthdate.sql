alter table public.profiles
  add column if not exists birth_date date;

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
  birth_date_text text := btrim(coalesce(metadata ->> 'birth_date', ''));
  profile_birth_date date;
  calculated_age integer;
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

  if birth_date_text !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then
    raise exception 'A valid birthdate is required'
      using errcode = '23514';
  end if;

  profile_birth_date := birth_date_text::date;
  calculated_age := date_part('year', pg_catalog.age(current_date, profile_birth_date))::integer;

  if calculated_age < 1 or calculated_age > 120 then
    raise exception 'Birthdate must correspond to an age between 1 and 120'
      using errcode = '23514';
  end if;

  insert into public.profiles (
    id,
    full_name,
    phone,
    college,
    course_year,
    username,
    birth_date
  )
  values (
    new.id,
    full_name,
    phone,
    college,
    course_year,
    username,
    profile_birth_date
  );

  return new;
end;
$$;

drop trigger if exists venturex_on_auth_user_created on auth.users;
create trigger venturex_on_auth_user_created
  after insert on auth.users
  for each row execute function public.venturex_create_profile();
