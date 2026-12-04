import type { CheckInput, CheckResult } from "@/types";

// Availability only — input validation happens first in src/lib/validate.ts.
export const DAY_MINUTES = 1440;

// Two intervals overlap if they share any interior point.
// Touching endpoints (e.g. 600–660 and 660–720) are allowed.
function overlaps(aStart: number, aEnd: number, bStart: number, bEnd: number): boolean {
  return aStart < bEnd && bStart < aEnd;
}

export function checkAvailability(input: CheckInput): CheckResult {
  const { room, start, duration } = input;
  const end = start + duration;

  // Blocked rooms cannot be booked at all.
  if (room.blocked) {
    return {
      level: "error",
      title: "Unavailable",
      detail: `${room.name} is blocked — ${room.blockReason ?? "not available for booking"}.`,
      reasonCode: "ROOM_BLOCKED",
      isAvailable: false,
    };
  }

  // Overlap with existing bookings (touching endpoints allowed).
  const clash = room.bookings.find((b) => overlaps(start, end, b.start, b.end));
  if (clash) {
    return {
      level: "error",
      title: "Unavailable",
      detail: `This interval overlaps an existing booking: "${clash.label}" (${clash.start}–${clash.end} min).`,
      reasonCode: "OVERLAP",
      isAvailable: false,
    };
  }

  return {
    level: "ok",
    title: "Available",
    detail: `${room.name} is available from ${start} to ${end} min. You can book this slot.`,
    reasonCode: "AVAILABLE",
    isAvailable: true,
  };
}
