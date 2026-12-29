create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  phone text,
  college text,
  course_year text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.attendee_registrations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  admit_card_token uuid not null unique default gen_random_uuid(),
  status text not null default 'confirmed'
    check (status in ('confirmed', 'cancelled')),
  created_at timestamptz not null default now()
);

create table public.event_enrollments (
  id uuid primary key default gen_random_uuid(),
  attendee_registration_id uuid not null
    references public.attendee_registrations(id) on delete cascade,
  event_id text not null,
  participation_mode text not null
    check (participation_mode in ('solo', 'duo', 'team')),
  team_name text,
  event_answers jsonb not null default '{}'::jsonb,
  status text not null default 'confirmed'
    check (status in ('confirmed', 'waitlisted', 'under_review', 'cancelled')),
  created_at timestamptz not null default now(),
  unique (attendee_registration_id, event_id),
  unique (id, event_id)
);

create table public.event_enrollment_members (
  id uuid primary key default gen_random_uuid(),
  event_enrollment_id uuid not null,
  event_id text not null,
  profile_id uuid references public.profiles(id) on delete set null,
  invited_email text not null,
  role text not null default 'member'
    check (role in ('captain', 'member')),
  invitation_status text not null default 'invited'
    check (invitation_status in ('invited', 'joined', 'declined')),
  created_at timestamptz not null default now(),
  foreign key (event_enrollment_id, event_id)
    references public.event_enrollments(id, event_id) on delete cascade
);

create unique index event_enrollment_members_unique_profile_event
  on public.event_enrollment_members (event_id, profile_id)
  where profile_id is not null;

create unique index event_enrollment_members_unique_invitation
  on public.event_enrollment_members (event_enrollment_id, lower(invited_email));

create unique index event_enrollment_members_one_captain
  on public.event_enrollment_members (event_enrollment_id)
  where role = 'captain';

alter table public.profiles enable row level security;
alter table public.attendee_registrations enable row level security;
alter table public.event_enrollments enable row level security;
alter table public.event_enrollment_members enable row level security;
