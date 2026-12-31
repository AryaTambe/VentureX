# Venture X Registration System — Current Status

## Summary

Venture X is a Next.js 16 / React 19 application with Supabase Auth, Postgres-backed attendee and event registration, protected organizer routes, and a downloadable entry pass. The earlier description of FormSubmit and browser-only pass storage is no longer the current implementation.

The approved migration `20261231100000_separate_course_and_study_year.sql` was applied in the configured Supabase project on 2026-12-31. A read-only follow-up check confirmed that `profiles.course` and `profiles.study_year` are now available. Supabase Auth **Confirm email** was then disabled and remained off after reloading the settings page. This permits signup without an email verification message, but does not verify email ownership. No test account was created by this work, so signup still needs one retry; if it fails, check Supabase Auth/Postgres logs.

## Current functionality

The public landing page shows the three-level Venture Tournament and Kirti Got Latent. Attendees can create accounts, sign in with email or username, download their main entry pass, and enroll in events separately. Event registrations and profiles are stored in Supabase. Organizers use a role-protected console to view participant/event data, export CSVs, invite attendees, cancel registrations, and download private pitch decks.

## Issues addressed in the current code review

The auth callback now validates the resolved redirect origin, and login returns generic credential failures with a bounded in-process throttle. Event-enrollment multipart bodies are size-bounded before parsing, accepted parts are restricted, and deck uploads are checked against file signatures/package entries. The phone-copy UI now reports success only after the clipboard write succeeds, and the score-preview slider is locked during the reveal. The Supabase environment template is populated, the stale prototype-era report was replaced, and unused birthdate helpers were removed. Focused built-in Node tests cover redirect validation and login throttling.

The login limiter is process-local and is not a substitute for a shared edge/distributed limiter on a serverless or multi-instance production host. Configure one after selecting the production host. No lint script is configured.

## Remaining launch checks

1. Retry signup once. Do not repeatedly submit signup; if the database error remains, check the Supabase Auth and Postgres logs for the profile-trigger error.
2. The current project has **Confirm email** disabled (verified after reload). This no-OTP flow does not verify that an attendee owns the submitted email address; keep that tradeoff in mind before launch.
3. Configure and test SMTP/invite email settings if organizers will invite attendees. Confirm the invite template uses the documented `token_hash` callback and allowlist the production redirect URL.
4. Choose and verify a production host, including trusted client-IP headers, distributed login throttling, request-size limits, and callback allowlists.
5. Event-registration confirmation emails, QR check-in validation, and event capacity/deadline enforcement are not implemented/configured.
6. Use fabricated test records to exercise signup, pass download, both event forms, duplicate handling, uploads, admin views/exports, invitations, cancellation, and private deck downloads. Do not use real participant data for tests.
7. Confirm the college/event organizers' privacy notice, access controls, retention, backups, and support ownership before launch.
