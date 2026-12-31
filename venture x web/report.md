# Venture X Event Registration: Improvement Report

## Executive summary

The site has a polished event-discovery and registration interface, but it is not yet a dependable system for managing registrations. The current frontend sends submissions to FormSubmit by email and saves “passes” only in the visitor’s browser. Organizers do not have a central, authoritative registration list or an admin interface. Initial Supabase scaffolding has since been added, but no Supabase project is connected and no registration API is implemented.

**Recommendation:** Before using this as the official registration channel, connect the form to a server-side backend and central database. Add organizer-only tools to search, export, update, and check in registrants. Until that is in place and tested, treat email delivery as a notification channel—not as the system of record.

## What the current site does

- Displays event information and lets visitors select events.
- Collects participant details and event-specific answers.
- Sends form data and an optional deck attachment from the browser to FormSubmit.
- Creates a pass ID in the browser and stores the pass in that browser’s `localStorage`.
- Shows a QR-like graphic, but it is generated visually from the pass ID and is not a standards-based, scannable QR code.
- Runs as a Next.js App Router site. The repository includes an initial Supabase schema and client helpers, but no configured application backend or database.

Relevant implementation: `frontend/src/components/RegistrationSection.jsx`, `frontend/src/App.jsx`, `frontend/src/data/events.js`, and `frontend/netlify.toml`. Backend preparation: `backend/README.md` and `backend/supabase/migrations/`.

## Gaps and risks to address

### Critical before launch

1. **A pass can be shown even when email delivery fails.** The submission handler creates and displays the pass in its `finally` block, regardless of whether FormSubmit accepted the registration. A visitor could therefore see a registration-like confirmation without a successful delivery. Only confirm registration after the backend has durably saved it; distinguish “saved” from “confirmation email sent.”
2. **No central registration record.** Browser storage is local to one device/browser and can be cleared or edited. It cannot serve as the organizer’s attendance list, and visitors cannot reliably retrieve passes on another device.
3. **No duplicate prevention or authoritative pass IDs.** The pass ID is generated client-side using a short random value. Generate unique IDs on the server and enforce uniqueness in the database. Decide whether repeat submissions should be blocked, updated, or allowed.
4. **No organizer controls.** There is no authenticated admin view for reviewing registrations, correcting records, managing event capacity, or checking attendees in.
5. **Personal data is sent directly to a third-party email service.** Review institutional approval, data retention, access to the organizer mailbox, attachment handling, and the privacy notice/consent before collecting participant data this way. Avoid putting private credentials in frontend code.

### Important improvements

- **Registration constraints:** Validate formats and event-specific rules on the server, not only in the browser. Match participation options and team-size rules to each event; the current form has a general Solo/Team choice while event formats vary.
- **Reliable email:** Save the registration first, then send confirmation/organizer notifications. Record notification status and provide a retry path so email outages do not lose registrations.
- **Real QR check-in:** Generate a genuine QR code containing an opaque registration token, then validate it through an organizer check-in screen. Do not encode personal details in the QR code.
- **Capacity and deadlines:** Add configurable opening/closing times, per-event capacity and waitlists if needed. Enforce these atomically on the server to avoid overbooking.
- **Operational access:** Provide CSV export, filters by event/status, registration timestamps, and a clear correction/cancellation process. Protect exports and admin access.
- **Accessibility and clarity:** Explain what happens after submission, show field-level validation, make errors and success states accessible, and state how participant data will be used and retained.

## Recommended target

### Participant flow

1. Select one or more events and enter participant/team details.
2. Submit over HTTPS to a server-side endpoint.
3. The server validates the submission, checks event availability and duplicates, and creates the registration and event entries in one database transaction.
4. The site shows confirmation only after the database save succeeds, with a server-issued registration ID.
5. Send confirmation and organizer notifications asynchronously or through a retryable job. Show notification status separately from registration status.
6. Let a participant retrieve or update a registration only through a verified process, such as a one-time email link.

### Organizer flow

- Sign in with institution-approved accounts and role-based permissions.
- Search and filter registrations; view event/team details; update status with an audit trail.
- Export only the fields needed for event operations.
- Scan genuine QR codes at check-in; prevent duplicate check-ins and show a clear attendee result.
- Configure event capacity, registration dates, and cancellation/waitlist policy.

### Data model to start with

- **Registration:** server-generated ID, created/updated timestamps, participant contact details, status, consent/privacy-notice version.
- **RegistrationEvent:** registration ID, event ID, event-specific answers, team details where applicable.
- **CheckIn:** registration-event ID, check-in timestamp, staff account.
- **AdminAuditLog:** staff account, action, record ID, timestamp, and changed fields.

Keep event-specific answers structured and associated with the relevant event. Restrict database access with server-side authorization and least privilege; never expose admin credentials or unrestricted database keys in the browser.

## Practical implementation roadmap

### Phase 1 — Make the current flow honest and safe

- Fix the confirmation behavior so failed delivery cannot produce a successful-looking pass.
- Add a clear privacy notice and consent appropriate to the college’s approved process.
- Verify FormSubmit activation, attachment handling, mobile behavior, and delivery failures end to end.
- Make a manual backup/export and attendee-list process explicit. This is a temporary fallback, not a durable system.

### Phase 2 — Establish the source of truth

- Connect the prepared Supabase Auth/Postgres schema and implement authenticated Next.js Route Handlers with server-side validation and authorization.
- Add server-side validation, unique IDs, duplicate policy, database persistence, and protected admin authentication.
- Migrate the form submission to the backend. Keep email as a notification, not the only record.
- Add admin search/filter and CSV export; test backups and restoration.

### Phase 3 — Run event operations

- Add capacity/deadline controls and a waitlist if required.
- Add real QR generation and a staff-only check-in view.
- Test permission boundaries, duplicate submissions, concurrent final-slot registrations, email failures, and recovery from backups.
- Train organizers and document who can access participant information and how long it is retained.

## Launch checklist

- [ ] A test registration appears in the central organizer view, not only in email or browser storage.
- [ ] A failed network/database request never displays a successful registration confirmation.
- [ ] Duplicate submissions and server-issued IDs follow the agreed policy.
- [ ] Event capacity and registration deadlines are enforced server-side if applicable.
- [ ] Admin access is restricted to approved staff; participant data is not publicly queryable.
- [ ] Confirmation and organizer emails can fail/retry without losing the saved registration.
- [ ] QR codes scan and check-in status is validated server-side.
- [ ] CSV export, backup, restore, privacy notice, retention, and support contact have been tested.

## Bottom line

The site is a strong event landing page and registration-form prototype. For the college to manage registrations reliably, it needs a server-side source of truth, protected organizer tools, and a corrected confirmation flow. Prioritize saving and managing registrations first; add QR check-in and capacity controls after that foundation is working.
