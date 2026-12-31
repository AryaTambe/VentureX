# Project Rules: Venture X

Read this file before changing the project. It records the current architecture and behaviors to preserve; it is not a substitute for checking the current source. If the code has changed, treat the code as authoritative and update this guide when appropriate.

## Project purpose

Venture X is the college event landing page and participant registration frontend for E-Cell / KIIC. Attendees create an account to get a downloadable main entry pass, then separately enroll in events. Organizers use a protected dashboard to view registrations and download CSV data.

## Current stack and deployment

- Next.js 16 App Router, React 19, JavaScript/JSX, Tailwind CSS 4, Framer Motion, Lucide icons.
- This is an npm-workspaces monorepo: `frontend/` contains the Next.js 16 App Router app, while `backend/` contains Supabase schema migrations and setup documentation.
- From the repository root, `npm run dev`, `npm run build`, `npm run start`, and `npm test` delegate to the `frontend` workspace. Focused tests use Node's built-in test runner; no lint script is configured.
- Main route/layout: `frontend/app/page.jsx` and `frontend/app/layout.jsx`. Existing page composition remains in `frontend/src/App.jsx` and its components.
- Password-based account registration/sign-in UI is `frontend/app/sign-in/`; invite callback is `frontend/app/auth/callback/route.js`; login API is `frontend/app/api/auth/login/route.js`.
- Attendee passes are served from `frontend/app/my-passes/` and `frontend/app/api/passes/entry-pass/route.js`. `/dashboard` redirects attendees to `/my-passes`; `/admin` is server-gated by the profile role. `frontend/src/lib/server/current-account.js` validates the Supabase user and loads the server-side profile.
- Tailwind CSS 4 is processed by `@tailwindcss/postcss` in `frontend/postcss.config.mjs`; global styles are imported by `frontend/app/layout.jsx`.
- `frontend/netlify.toml` contains only a Next build command. No hosting provider has been selected or configured as the production target; verify deployment requirements when the owner chooses a host.
- Document metadata, viewport settings, and Google Fonts links are in `frontend/app/layout.jsx`.
- Next.js Route Handlers live in `frontend/app/api`; browser-safe Supabase code lives in `frontend/src/lib/supabase`; server-only Supabase clients live in `frontend/src/lib/server`; database migrations live in `backend/supabase/migrations`.
- `frontend/.env.example` documents the required Supabase variables. `frontend/.env.local` may contain real credentials only on the developer's machine and must never be committed or read into conversation logs. The user has generated a Google App Password labeled `SMTP`; its value was not shared, and SMTP setup in Supabase is not confirmed.

## Current architecture and source of truth

- `frontend/src/App.jsx`: single-page composition, selected-event state, event modal state, and auth-session state.
- `frontend/app/page.jsx`: Next.js home route that renders the existing client-side application.
- `frontend/app/layout.jsx`: root document, metadata, viewport, fonts, and global CSS.
- `frontend/app/sign-in/`: password-based account creation and login; attendee signup uses an email without verification and collects separate course and study-year fields.
- `frontend/app/auth/callback/route.js`: exchanges Supabase PKCE email-verification codes, clears the temporary verification session, and only redirects to local paths.
- `frontend/app/api/auth/login/route.js`: same-origin password login; username-to-email resolution stays server-side, failures use a generic message, and a bounded in-process throttle is defense in depth. Configure a distributed/edge limit when choosing a production host.
- `frontend/app/my-passes/`: authenticated attendee entry-pass page.
- `frontend/app/dashboard/`: legacy route redirecting attendees to their pass and admins to `/admin`.
- `frontend/app/admin/page.jsx` and `frontend/app/admin/admin-console.jsx`: server-protected organizer console with attendee/event tables, CSV exports, attendee invitations, and registration cancellation.
- `frontend/app/api/admin/`: admin-only routes for attendee management, exports, and private pitch-deck downloads. Every route rechecks the server-side role before using the Supabase service key.
- `frontend/app/api/registrations/events/route.js`: authenticated event enrollment endpoint; bounds multipart body parsing, limits accepted fields, validates deck signatures and event answers, and stores each enrollment in Supabase.
- `frontend/app/set-password/`: invited attendees set their own password after verifying the Supabase invite link.
- `frontend/postcss.config.mjs`: Tailwind CSS 4 PostCSS integration.
- `frontend/src/components/`: page sections and UI: navigation, hero, event browsing, feature spotlights, registration, footer, event/pass modals, branding, and effects.
- `frontend/src/data/events.js`: canonical definitions for the three-level Venture Tournament and Kirti Got Latent, event IDs, rules, and dynamic registration fields. Keep event-specific content here; do not fork it into unrelated components.
- `frontend/src/index.css`: global Tailwind import, theme tokens, base/mobile browser styling, and shared visual effects.
- `frontend/src/components/RegistrationSection.jsx`: event selection, team/event-specific fields, authenticated Supabase enrollment submission, and enrollment confirmation. The main attendee pass is separate.
- `frontend/src/components/Navbar.jsx`: desktop/mobile navigation and registration/pass actions.
- `backend/README.md`: Supabase setup and backend boundary notes.
- `backend/supabase/migrations/`: initial schema, profile username/role, optional birthdate, admin/event-registration, and separate course/study-year migrations. On 2026-12-31 the latest migration was applied through the Supabase SQL Editor and `profiles.course` / `profiles.study_year` were verified; migration history still needs careful checking before any future re-application.
- `report.md`: assessment and recommendations for making registration operationally reliable.

## Existing behavior to preserve

- Keep the one-page event discovery and registration experience unless the user approves a product change.
- Preserve event selection, select-all/clear, event detail modal, registration navigation, and the mobile menu.
- The current event list is intentionally two entries: `venture-tournament` (Brain Battle → Founder Face-Off → Startup Mic) and `kirti-got-latent`. Keep their IDs stable; they are referenced by registration logic and stored enrollments.
- Preserve event-specific field behavior, including required fields, optional fields, team details, and the Startup Mic deck link/file inputs.
- Preserve the current visual identity: dark/obsidian backgrounds, crimson accents, Orbitron/Chakra Petch/Inter typography, responsive layouts, mobile-safe form input sizing, and touch-friendly controls.
- Keep main entry-pass generation separate from event enrollment. Pass downloads are authenticated and contain a real QR code derived from the stored attendee token.
- Browser APIs such as `localStorage`, `document`, `navigator`, `window`, and `fetch` need deliberate client-side boundaries. Do not access browser globals during server rendering.
- Components using React hooks, Framer Motion, event handlers, or browser APIs need to be client components in the Next.js App Router. Start with the smallest safe client boundary; do not rewrite every component without need.
- Keep accessibility semantics, button types, labels, validation feedback, keyboard behavior, and reduced-motion considerations when touching UI.

## Registration: current limitations and known defect

- Supabase helpers, password signup/login, profile creation, and a role-gated organizer console exist. The current VentureX Supabase project has **Confirm email** disabled (verified 2026-12-31), so attendee signup does not require a verification email and email ownership is not checked; admin invitations still use email.
- On a new project, apply `20261230220000_admin_registration_management.sql` and `20261231100000_separate_course_and_study_year.sql` once in timestamp order before relying on their features. The latter was applied to the current project on 2026-12-31 and the separate course/year columns were verified. Inspect the existing schema before applying migrations; do not rerun completed migrations.
- The admin console reads attendees and their event enrollments, exports separate main/event CSV files, sends account invitations, and cancels attendee registrations without deleting the account or history. Supabase Auth email/SMTP and the documented invitation email template must be configured for invites.
- Startup Mic pitch decks are stored in a private Supabase Storage bucket; only admins can obtain short-lived download links.
- Event enrollment emails are not sent automatically. Do not send attendee details to FormSubmit; the Supabase database is the source of truth.
- Attendee registration tokens are stored in Supabase. The downloadable pass embeds a real QR with the token; a scanner/check-in validation workflow is not implemented.
- Event registration confirmation follows a successful Supabase save. Event confirmation emails are not sent.
- Do not invent or expose database credentials, admin secrets, or service-role keys in browser code. Registration and management routes must keep server-side validation and authorization.
- Avoid sending real participant data during local testing. Use fabricated test records and verify email/database behavior only in an explicitly configured test environment.

## Next.js maintenance and future backend guardrails

1. Inspect the actual working tree and current package/config files before editing. Do not assume this guide is current.
2. Respect Next's server/client component boundary; add `'use client'` only where required.
3. Preserve existing event data and user-visible flow. Do not change registration semantics, email provider, event copy, or contact information without an explicit requirement.
4. Do not assume the production hosting provider. Recheck route handling, runtime support, and deployment configuration after the owner chooses one.
5. The `backend/` folder holds schema/setup; the HTTP API will run through Next.js Route Handlers in `frontend/app/api`. Do not add a separate server unless the owner approves a separate deployment and its extra operations.
6. Never put database credentials, admin secrets, or service-role keys in browser code. Avoid sending real participant data during local testing; use fabricated test records and an explicitly configured test environment.
7. Avoid unrelated formatting/refactors and dependency upgrades. Use compatible versions and explain necessary version/configuration choices.

## Durable project logging

- Keep `PROJECT_LOG.md` as the continuation record. After each completed project task, append a concise dated entry with the user decision, changes made, verification, and next action.
- Never put passwords, App Passwords, API keys, tokens, private participant data, or other secrets in the log.
- If the user asks for a chat transcript, include the conversation messages recoverable from session history and clearly note omitted tool activity or attachments; do not pretend unavailable history was recovered.

## Required verification after migration

- Run `npm run build`; fix build errors rather than stopping at a successful dev server.
- Confirm the landing page renders, styles/fonts load, and mobile and desktop navigation work.
- Exercise the two event entries and three tournament levels, event selection, event-specific fields, file/link inputs, attendee signup/login, pass download, admin CSV exports, and fallback/error states.
- Confirm browser-only storage/actions do not throw during server rendering or hydration.
- Confirm route handling and deployment output work on the chosen host once one is selected.
- Compare key visual sections against the pre-migration app and report anything that could not be verified.
- `npm test` runs focused Node tests for local auth redirects and the login throttle. No lint script is configured; do not claim lint passed.
