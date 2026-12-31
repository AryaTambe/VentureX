alter table public.profiles
  add column if not exists course text,
  add column if not exists study_year text;

update public.profiles
set course = course_year
where course is null
  and course_year is not null;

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
  course text := btrim(coalesce(metadata ->> 'course', ''));
  study_year text := btrim(coalesce(metadata ->> 'study_year', ''));
  birth_date_text text := btrim(coalesce(metadata ->> 'birth_date', ''));
  legacy_course_year text := nullif(btrim(coalesce(metadata ->> 'course_year', '')), '');
begin
  if full_name = '' or phone = '' or college = '' or course = '' or study_year = '' then
    raise exception 'Required attendee profile fields are missing'
      using errcode = '23514';
  end if;

  if length(full_name) > 120 or length(phone) > 32 or length(college) > 160
    or length(course) > 120 or length(study_year) > 40 then
    raise exception 'Attendee profile fields exceed their maximum lengths'
      using errcode = '23514';
  end if;

  if username !~ '^[a-z0-9_]{3,24}$' then
    raise exception 'Username must contain 3 to 24 letters, numbers, or underscores'
      using errcode = '23514';
  end if;

  insert into public.profiles (
    id,
    full_name,
    phone,
    college,
    course_year,
    username,
    birth_date,
    course,
    study_year
  )
  values (
    new.id,
    full_name,
    phone,
    college,
    coalesce(legacy_course_year, concat_ws(', ', course, study_year)),
    username,
    case
      when birth_date_text = '' then null
      else birth_date_text::date
    end,
    course,
    study_year
  );

  return new;
end;
$$;

drop trigger if exists venturex_on_auth_user_created on auth.users;
create trigger venturex_on_auth_user_created
  after insert on auth.users
  for each row execute function public.venturex_create_profile();
