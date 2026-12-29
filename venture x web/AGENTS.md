# Project Rules: Venture X

Read this file before changing the project. It records the current architecture and behaviors to preserve; it is not a substitute for checking the current source. If the code has changed, treat the code as authoritative and update this guide when appropriate.

## Project purpose

Venture X is the college event landing page and participant registration frontend for E-Cell / KIIC. Participants can browse event details, choose events, submit participant and event-specific details, and view a pass. The longer-term goal is to support reliable registration management by organizers.

## Current stack and deployment

- Next.js 16 App Router, React 19, JavaScript/JSX, Tailwind CSS 4, Framer Motion, Lucide icons.
- This is an npm-workspaces monorepo: `frontend/` contains the Next.js 16 App Router app, while `backend/` contains Supabase schema migrations and setup documentation.
- From the repository root, `npm run dev`, `npm run build`, and `npm run start` delegate to the `frontend` workspace. No configured test or lint script.
- Main route/layout: `frontend/app/page.jsx` and `frontend/app/layout.jsx`. Existing page composition remains in `frontend/src/App.jsx` and its components.
- Tailwind CSS 4 is processed by `@tailwindcss/postcss` in `frontend/postcss.config.mjs`; global styles are imported by `frontend/app/layout.jsx`.
- `frontend/netlify.toml` contains only a Next build command. No hosting provider has been selected or configured as the production target; verify deployment requirements when the owner chooses a host.
- Document metadata, viewport settings, and Google Fonts links are in `frontend/app/layout.jsx`.
- Next.js Route Handlers live in `frontend/app/api`; browser-safe Supabase code lives in `frontend/src/lib/supabase`; server-only Supabase clients live in `frontend/src/lib/server`; database migrations live in `backend/supabase/migrations`.
- `frontend/.env.example` documents the required Supabase variables. `frontend/.env.local` must contain real credentials only on the developer's machine and must never be committed. No Supabase project or credentials are configured yet.

## Current architecture and source of truth

- `frontend/src/App.jsx`: single-page composition, selected-event state, modal state, and saved-pass state.
- `frontend/app/page.jsx`: Next.js home route that renders the existing client-side application.
- `frontend/app/layout.jsx`: root document, metadata, viewport, fonts, and global CSS.
- `frontend/postcss.config.mjs`: Tailwind CSS 4 PostCSS integration.
- `frontend/src/components/`: page sections and UI: navigation, hero, event browsing, feature spotlights, registration, footer, event/pass modals, branding, and effects.
- `frontend/src/data/events.js`: canonical event definitions, event IDs, event formats/rules, and dynamic registration fields. Keep event-specific content here; do not fork it into unrelated components.
- `frontend/src/index.css`: global Tailwind import, theme tokens, base/mobile browser styling, and shared visual effects.
- `frontend/src/components/RegistrationSection.jsx`: current participant form, event-specific fields, pass creation, FormSubmit integration, and fallback email link.
- `frontend/src/components/Navbar.jsx`: desktop/mobile navigation and registration/pass actions.
- `backend/README.md`: Supabase setup and backend boundary notes.
- `backend/supabase/migrations/`: initial schema; it has not been applied to a live Supabase project.
- `report.md`: assessment and recommendations for making registration operationally reliable.

## Existing behavior to preserve

- Keep the one-page event discovery and registration experience unless the user approves a product change.
- Preserve event selection, select-all/clear, event detail modal, registration navigation, and the mobile menu.
- Preserve all content and stable event IDs from `frontend/src/data/events.js`; IDs are referenced by registration logic and must not be casually renamed.
- Preserve event-specific field behavior, including required fields, optional fields, team details, and the Startup Mic deck link/file inputs.
- Preserve the current visual identity: dark/obsidian backgrounds, crimson accents, Orbitron/Chakra Petch/Inter typography, responsive layouts, mobile-safe form input sizing, and touch-friendly controls.
- Preserve pass viewing/copying and the confirmation/backup-email UX during framework-only changes. The known registration-confirmation defect below remains a separate fix before relying on this flow for official registration management.
- Browser APIs such as `localStorage`, `document`, `navigator`, `window`, and `fetch` need deliberate client-side boundaries. Do not access browser globals during server rendering.
- Components using React hooks, Framer Motion, event handlers, or browser APIs need to be client components in the Next.js App Router. Start with the smallest safe client boundary; do not rewrite every component without need.
- Keep accessibility semantics, button types, labels, validation feedback, keyboard behavior, and reduced-motion considerations when touching UI.

## Registration: current limitations and known defect

- Backend scaffolding exists, but there is no configured Supabase project, implemented authentication flow, registration API, live database, or organizer dashboard.
- The browser posts registration form data to the FormSubmit AJAX endpoint configured in `RegistrationSection.jsx`. Email is not a central, durable registration database.
- Passes are stored in the visitor's browser `localStorage` (`venturex_passes_v1` in `App.jsx`); they are not retrievable across devices and are not authoritative for organizers.
- Pass IDs are generated in the browser. The displayed QR-like graphic is not a real scannable QR code.
- **Known defect:** registration completion/pass state is set in a `finally` block even when FormSubmit fails. A failed send may look like a successful registration. This framework migration leaves the existing submission semantics unchanged; fix this before relying on passes as confirmation of a centrally saved registration. Confirmation should reflect a durable successful save; report email-delivery failure separately.
- Do not invent or expose database credentials, admin secrets, or service-role keys in browser code. Any real registration backend requires server-side validation, authorization, privacy/retention decisions, and a clear source of truth.
- Avoid sending real participant data during local testing. Use fabricated test records and verify email/database behavior only in an explicitly configured test environment.

## Next.js maintenance and future backend guardrails

1. Inspect the actual working tree and current package/config files before editing. Do not assume this guide is current.
2. Respect Next's server/client component boundary; add `'use client'` only where required.
3. Preserve existing event data and user-visible flow. Do not change registration semantics, email provider, event copy, or contact information without an explicit requirement.
4. Do not assume the production hosting provider. Recheck route handling, runtime support, and deployment configuration after the owner chooses one.
5. The `backend/` folder holds schema/setup; the HTTP API will run through Next.js Route Handlers in `frontend/app/api`. Do not add a separate server unless the owner approves a separate deployment and its extra operations.
6. Never put database credentials, admin secrets, or service-role keys in browser code. Avoid sending real participant data during local testing; use fabricated test records and an explicitly configured test environment.
7. Avoid unrelated formatting/refactors and dependency upgrades. Use compatible versions and explain necessary version/configuration choices.

## Required verification after migration

- Run `npm run build`; fix build errors rather than stopping at a successful dev server.
- Confirm the landing page renders, styles/fonts load, and mobile and desktop navigation work.
- Exercise event selection, select-all/clear, event details, registration validation, event-specific fields, file/link inputs, pass display, and fallback/error states.
- Confirm browser-only storage/actions do not throw during server rendering or hydration.
- Confirm route handling and deployment output work on the chosen host once one is selected.
- Compare key visual sections against the pre-migration app and report anything that could not be verified.
- Since no test/lint scripts are currently configured, do not claim they passed. Add focused tests only for behavior changes that need coverage.
