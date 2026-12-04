import type { ValidationError } from "@/types";

export const DAY_MINUTES = 1440;
export const MAX_BOOKING_MINUTES = 120;

// Pure input validation — runs before any availability logic.
// Returns a ValidationError with a reasonCode, or null when the input is valid.
export function validateInput(
  now: number,
  start: number,
  duration: number,
): ValidationError | null {
  if (!Number.isFinite(now) || !Number.isFinite(start) || !Number.isFinite(duration)) {
    return {
      reasonCode: "INVALID_INPUT",
      message: "Current time, start, and duration must be valid numbers in minutes from midnight.",
    };
  }
  if (
    now < 0 || now > DAY_MINUTES ||
    start < 0 || start > DAY_MINUTES ||
    duration < 0 || duration > DAY_MINUTES
  ) {
    return {
      reasonCode: "INVALID_INPUT",
      message: `Times must fall between 00:00 and 24:00 (0–${DAY_MINUTES} minutes).`,
    };
  }
  if (start + duration > DAY_MINUTES) {
    return {
      reasonCode: "INVALID_INPUT",
      message: `Start plus duration must not pass midnight (0–${DAY_MINUTES} minutes).`,
    };
  }
  if (duration <= 0 || duration > MAX_BOOKING_MINUTES) {
    return {
      reasonCode: "INVALID_DURATION",
      message: `Duration must be between 1 and ${MAX_BOOKING_MINUTES} minutes. You entered ${duration}.`,
    };
  }
  if (start <= now) {
    return {
      reasonCode: "START_NOT_AFTER_NOW",
      message: `The start time must be later than the current time (${now} min).`,
    };
  }
  return null;
}
