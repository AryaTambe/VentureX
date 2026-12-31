# Venture X Registration Workflow

This document describes the agreed attendee and organizer workflow, where the data is stored, and what must be configured before testing.

## Attendee workflow

### 1. Create an account

An attendee opens **Register Now** and creates an account using:

- Full name
- Username
- Email address (used for account access and contact, but not verified)
- Password (at least 8 characters)
- Phone number
- College / institution
- Course
- Study year

Birthdate is not collected. Course and study year are separate fields.

Supabase Auth creates the login. A database trigger creates the attendee profile and main attendee registration, including a unique pass token. **Email confirmations must be disabled in Supabase Auth** for this flow; no verification email should be sent.

### 2. Download the main entry pass

After signup or login, attendees are taken to **My Pass**. The page shows their pass ID and a **Download entry pass** button. The downloaded SVG pass contains their attendee details and a real QR code derived from the stored pass token.

This is the main event entry pass. It is not the same as an event enrollment. The QR token is not yet connected to an organizer check-in/scanning workflow.

### 3. Enroll in events

An attendee must be signed in to submit the event form on the home page. They can register for one or both of these entries:

1. **The Venture Tournament**
   - Level 1: Brain Battle
   - Level 2: The Founder Face-Off
   - Level 3: The Startup Mic
2. **Kirti Got Latent** — the special stage event

The form keeps participation/team details and event-specific submissions. A successful submission is stored in Supabase and confirms the event enrollment; it does not create or replace the main entry pass.

## Organizer workflow

- The organizer signs in through the same sign-in page as attendees.
- `/admin` is restricted on the server to an account with the existing Supabase `admin` profile role. The admin password is not hardcoded in the source code. Keep only the intended organizer account in that role.
- The admin console lists main attendee registrations and event enrollments.
- Organizers can download a CSV for the main attendee list or for either event. Excel opens these CSV files.
- Tournament pitch decks are stored in a private Supabase Storage bucket and are available to admins through the console.

## Where data lives

- **Supabase Auth:** email/username login and password.
- **`public.profiles`:** attendee name, username, phone, college, course, study year, and role.
- **`public.attendee_registrations`:** main entry-pass token and status.
- **`public.event_enrollments`:** event choice, participation/team information, answers, and status.
- **Private Supabase Storage:** uploaded tournament pitch decks.
- **Next.js API routes:** server-side login, enrollment, pass download, admin exports, and organizer operations.

The database is the source of truth. The pass and event enrollment are not stored only in the browser.

## Setup before testing

1. Apply every unapplied SQL migration in `backend/supabase/migrations/` in timestamp order. On a new project, apply all five once. On an existing project, apply only migrations that have not already succeeded; do not rerun the initial schema migration, which uses plain `CREATE TABLE` statements. If unsure what ran, inspect the schema before applying files again. The latest profile migration is `20261231100000_separate_course_and_study_year.sql`; event registration and pass creation also require `20261230220000_admin_registration_management.sql`.
2. In Supabase **Authentication → Providers → Email**, disable email confirmations before accepting attendee signups.
3. Confirm the existing organizer account has the `admin` profile role.
4. Restart the Next.js app and test with fabricated attendee details first.

The current signup error, **“Database error saving new user,”** indicates the remote Supabase database is not yet aligned with the signup trigger/profile fields. The pending migrations need to be applied before signup, pass creation, event enrollment, and exports can be verified. No successful participant signup or event enrollment has been confirmed yet.

## Current implementation status

- The event list and attendee/pass flow have been updated to match this workflow.
- A sign-out control is available after login.
- Signup and pass pages display guidance when required database migrations are missing.
- A local production build must be run again after the most recent changes.
- No live Supabase migrations have been applied by this code change.
