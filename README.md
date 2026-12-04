# Smart Campus Room Availability Checker

Checks whether a campus room can be booked for a requested time slot.
Uses fictional booking data only.

## Setup
```bash
npm install
npm run dev
```

## Tests
```bash
npm test
npm run lint
npm run typecheck
npm run build
```

## Acceptance criteria
- AC1: start time is in the future
- AC2: duration is > 0 and ≤ 120 minutes
- AC3: overlapping bookings are unavailable
- AC4: blocked room is unavailable
- AC5: result is clear; bookings remain unchanged
- AC6: invalid inputs show understandable feedback