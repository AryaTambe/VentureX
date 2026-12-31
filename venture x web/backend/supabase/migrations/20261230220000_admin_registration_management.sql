create or replace function public.venturex_create_attendee_registration()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role = 'user' then
    insert into public.attendee_registrations (user_id)
    values (new.id)
    on conflict (user_id) do nothing;
  end if;

  return new;
end;
$$;

drop trigger if exists venturex_on_profile_created on public.profiles;
create trigger venturex_on_profile_created
  after insert on public.profiles
  for each row execute function public.venturex_create_attendee_registration();

insert into public.attendee_registrations (user_id)
select id
from public.profiles
where role = 'user'
on conflict (user_id) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'venturex-startup-decks',
  'venturex-startup-decks',
  false,
  10485760,
  array[
    'application/pdf',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  ]
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create or replace function public.venturex_cancel_attendee_registration(
  target_registration_id uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'Insufficient privileges'
      using errcode = '42501';
  end if;

  update public.event_enrollments
  set status = 'cancelled'
  where attendee_registration_id = target_registration_id
    and status <> 'cancelled';

  update public.attendee_registrations
  set status = 'cancelled'
  where id = target_registration_id
    and status <> 'cancelled';

  if not found then
    raise exception 'Attendee registration not found'
      using errcode = 'P0002';
  end if;
end;
$$;

revoke all on function public.venturex_cancel_attendee_registration(uuid) from public;
revoke execute on function public.venturex_cancel_attendee_registration(uuid) from anon, authenticated;
grant execute on function public.venturex_cancel_attendee_registration(uuid) to service_role;
