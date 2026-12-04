## Project
Smart Campus room availability checker; one fictional room, no real bookings.

## Constraints
Preserve AC1–AC6 (see below); no backend, database, login, or booking creation.
The Supabase instance is not used; do not add database persistence.

## Acceptance criteria
- AC1: Times are minutes from midnight (0–1440); 0 ≤ start < end ≤ 1440; start > now.
- AC2: Maximum booking length is 120 minutes.
- AC3: Blocked rooms cannot be booked.
- AC4: Overlapping existing bookings are rejected; touching endpoints are allowed.
- AC5: Availability check is a pure function — no fixture mutation, no booking creation.
- AC6: The page remains usable at desktop and narrow/mobile width and gives understandable validation feedback.

## Engineering rules
Prefer pure functions and minimal changes; use at most 2 justified patterns.
Do not mutate booking fixtures; keep responsive UI feedback.

## Forbidden actions
No new dependencies; no unrelated refactoring; no deployment or publishing; do not use Supabase / Supabase tools; no real personal data.

## Verification
All of the following must pass before proposing acceptance:
`npm run typecheck`, `npm run lint`, `npm test`, `npm run build`.
Add focused regression tests for any logic change.
Report changed files, rationale, and test evidence.

## Review gate
A human reviews the diff and the real test/build output before any change is accepted; the agent never merges or publishes on its own.
