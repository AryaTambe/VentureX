# Backend setup

This is a monorepo: `frontend/` contains the Next.js site and its API route handlers; `backend/` contains the database schema and backend setup notes. The API will run as part of the Next.js app, so there is no separate Express server or second deployment to maintain.

For the attendee and organizer flow in plain language, see [REGISTRATION_WORKFLOW.md](../REGISTRATION_WORKFLOW.md).

## Scaffold

- `frontend/app/api/health/route.js` reports whether required Supabase environment variables are present. A `configured` response does **not** prove a database connection works.
- `frontend/src/lib/supabase/client.js` creates the browser Supabase client.
- `frontend/src/lib/server/supabase-user.js` creates a cookie-aware client for the current user. Request handlers must call `auth.getUser()` to verify identity.
- `frontend/src/lib/server/supabase-admin.js` creates a server-only client with the Supabase secret key. This key bypasses Row Level Security; use it only after verifying the user and authorizing the operation.
- `backend/supabase/migrations/20261229180900_initial_schema.sql` creates profile, main attendee registration/admit-card, event enrollment, and team invitation tables. Row Level Security is enabled with no client policies yet (default deny).
- `backend/supabase/migrations/20261229184000_username_password_auth.sql` adds unique usernames and a protected `user`/`admin` role to profiles, and creates profiles when an attendee signs up with email/password.
- `backend/supabase/migrations/20261229190000_profile_birthdate.sql` adds optional birthdate support for older attendee records.
- `backend/supabase/migrations/20261230220000_admin_registration_management.sql` creates a main attendee registration for each regular profile, backfills existing attendees, creates the private Startup Mic deck bucket, and adds a service-role-only cancellation function.
- `backend/supabase/migrations/20261231100000_separate_course_and_study_year.sql` adds separate course and study-year profile fields and no longer requires a birthdate for new profiles.

## Connect a Supabase project

1. Create a Supabase project owned by the college/event organizers.
2. Copy `frontend/.env.example` to `frontend/.env.local`.
3. In Supabase project settings, copy the project URL, publishable key, and secret key into `frontend/.env.local`. Keep `SUPABASE_SECRET_KEY` server-only; never add a `NEXT_PUBLIC_` prefix or send it to the browser.
4. Add `http://localhost:3000/auth/callback` to the Supabase Auth redirect URL allowlist for local development. Add the production callback URL when a domain is chosen.
5. On a new project, apply all five SQL migrations once, in timestamp order, from the Supabase SQL Editor. On an existing project, apply only migrations that have not already succeeded. Do not rerun the initial schema migration: it uses plain `CREATE TABLE` statements and will fail if those tables already exist. If you are unsure which migrations ran, inspect the schema before rerunning anything. Do not put participant data in the project until access policies, registration routes, and the privacy/retention plan have been reviewed.
6. From the repository root, restart `npm run dev`, then open `http://localhost:3000/api/health`. `configured` checks only that variables are present; it does not test database queries or email.
7. Run `npm test` from the repository root for the focused auth-redirect and login-throttle tests.

Attendee signup and sign-in use email (not verified), unique username, and password. The profile form collects full name, phone, college, course, and study year separately; birthdate is not required. Passwords must be at least 8 characters. In the current VentureX project, Supabase Auth **Sign In / Providers → Confirm email** is disabled (verified 2026-12-31), so attendee signup does not need SMTP or an email verification code. This intentionally leaves attendee email ownership unverified. If confirmations are enabled again, signup will be blocked with an explicit setup message; existing unconfirmed accounts may need organizer confirmation. Username login resolves the account email only on the server.

An attendee registration and unique pass token are created when the attendee profile is created. After signup or login, attendees land on `/my-passes`; the download link returns an SVG pass containing a real QR code derived from the attendee's unique pass token. The attendee does not have a profile dashboard. Event participation is separate: the existing authenticated event form saves the selected event entries and event-specific answers to Supabase. The current event list is the three-level Venture Tournament plus Kirti Got Latent.

Supabase's built-in email provider is limited to 2 emails per hour and only sends to authorized team addresses. Email delivery is not needed for attendee signup. It is still needed for the admin console's optional attendee-invitation feature. For low-volume testing with Gmail:

1. Turn on 2-Step Verification for the Google account that will send the messages.
2. Create a Google App Password at [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords). App Passwords may be unavailable for some managed or protected Google accounts.
3. In Supabase **Authentication → SMTP Settings**, enable custom SMTP and enter:
   - Host: `smtp.gmail.com`
   - Port: `587` (TLS)
   - Username: the full Gmail address
   - Password: the Google App Password, not the normal Google password
   - Sender email: the same Gmail address; sender name: `Venture X`
4. Save and test with an attendee email that is not on the Supabase project team.

Keep the App Password in Supabase settings, not in the frontend, source code, or `.env.local`. Gmail has its own sending and anti-abuse limits, so use an event/transactional email provider or Google Workspace SMTP relay if sending volume grows. Supabase's separate password sign-in rate limits also apply.

Sign-in requires a same-origin JSON request, returns generic credential errors, and uses Supabase Auth to verify the password. The app also applies a bounded in-process attempt limit as defense in depth; because that state is not shared across serverless instances, configure a trusted distributed or edge rate limiter when selecting the production host. The hosting proxy must set trustworthy client-address headers.

The `/dashboard` route redirects attendees to `/my-passes`. The `/admin` route checks the profile role on the server. Admins use the same login form as attendees; no admin password is hardcoded in the source. Keep the existing Supabase account as the sole `admin` role account; new accounts always receive the `user` role. To promote an account, a project owner can run this in the Supabase SQL Editor after replacing the username:

```sql
update public.profiles set role = 'admin' where username = 'organizer_username';
```

Role changes are not available through signup or the public client. After applying the fourth migration, profile creation creates the main attendee registration and existing regular profiles are backfilled. The fifth migration adds separate course and study-year fields. The event form submits selected events and validated event-specific answers through an authenticated server route into `event_enrollments`. Tournament pitch decks are stored in a private Supabase Storage bucket and can be downloaded from the admin console through short-lived links.

The `/admin` console lists main attendees and registrations for every configured event, downloads separate CSV exports (openable in Excel), invites an attendee account, and cancels a main registration while retaining the account and history. Cancelling also marks the attendee's event enrollments cancelled. Admin routes verify the current account's role server-side before using the service key. Admin attendee invitations still require working Supabase Auth email/SMTP settings; the invite email template must use a `token_hash` callback:

```text
{{ .RedirectTo }}&token_hash={{ .TokenHash }}&type=invite
```

The callback verifies that invite and asks the attendee to set a password. Event registration data is stored in Supabase, not sent to FormSubmit. Event-registration notification emails and a check-in/QR validation workflow are not implemented.

No Supabase credentials are included here.
