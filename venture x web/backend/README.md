# Backend setup

This is a monorepo: `frontend/` contains the Next.js site and its API route handlers; `backend/` contains the database schema and backend setup notes. The API will run as part of the Next.js app, so there is no separate Express server or second deployment to maintain.

## Scaffold

- `frontend/app/api/health/route.js` reports whether required Supabase environment variables are present. A `configured` response does **not** prove a database connection works.
- `frontend/src/lib/supabase/client.js` creates the browser Supabase client.
- `frontend/src/lib/server/supabase-user.js` creates a cookie-aware client for the current user. Request handlers must call `auth.getUser()` to verify identity.
- `frontend/src/lib/server/supabase-admin.js` creates a server-only client with the Supabase secret key. This key bypasses Row Level Security; use it only after verifying the user and authorizing the operation.
- `backend/supabase/migrations/20261229180900_initial_schema.sql` creates profile, main attendee registration/admit-card, event enrollment, and team invitation tables. Row Level Security is enabled with no client policies yet (default deny).

## Connect a Supabase project

1. Create a Supabase project owned by the college/event organizers.
2. Copy `frontend/.env.example` to `frontend/.env.local`.
3. In Supabase project settings, copy the project URL, publishable key, and secret key into `frontend/.env.local`. Keep `SUPABASE_SECRET_KEY` server-only; never add a `NEXT_PUBLIC_` prefix or send it to the browser.
4. Apply the SQL migration from the Supabase SQL Editor. Do not put participant data in the project until access policies, registration routes, and the privacy/retention plan have been reviewed.
5. From the repository root, restart `npm run dev`, then open `http://localhost:3100/api/health`. `configured` checks only that variables are present; it does not test database queries or email.

No Supabase project or credentials are included here. Authentication screens, profile creation, registration endpoints, email delivery, and organizer access remain to be implemented.
