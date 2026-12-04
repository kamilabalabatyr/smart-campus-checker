import type { ExplainInput, ExplainResult, MockMode, ReasonCode } from "@/types";

const KNOWN_REASON_CODES: readonly ReasonCode[] = [
  "AVAILABLE",
  "ROOM_BLOCKED",
  "OVERLAP",
  "START_NOT_AFTER_NOW",
  "INVALID_DURATION",
  "INVALID_INPUT",
];

const MOCK_LATENCY_MS = 400;
const DEFAULT_TIMEOUT_MS = 3000;

const FALLBACK_TEMPLATES: Record<ReasonCode, string> = {
  AVAILABLE:
    "The room is free for your requested time slot and can be booked.",
  ROOM_BLOCKED:
    "This room is currently blocked and cannot be booked at any time.",
  OVERLAP:
    "The requested slot overlaps an existing booking in this room.",
  START_NOT_AFTER_NOW:
    "The start time must be later than the current time.",
  INVALID_DURATION:
    "The requested duration must be between 1 and 120 minutes.",
  INVALID_INPUT:
    "The provided times are not valid and could not be checked.",
};

export function fallbackExplanation(reasonCode: ReasonCode): string {
  return FALLBACK_TEMPLATES[reasonCode];
}

export function validateExplainInput(input: ExplainInput): string | null {
  if (typeof input.roomLabel !== "string" || input.roomLabel.trim() === "") {
    return "roomLabel must be a non-empty string.";
  }
  if (input.roomLabel.length > 40) {
    return "roomLabel must be at most 40 characters.";
  }
  if (!Number.isInteger(input.start) || input.start < 0 || input.start > 1440) {
    return "start must be an integer between 0 and 1440.";
  }
  if (!Number.isInteger(input.duration) || input.duration < 1 || input.duration > 120) {
    return "duration must be an integer between 1 and 120.";
  }
  if (!KNOWN_REASON_CODES.includes(input.reasonCode)) {
    return `Unknown reasonCode: ${input.reasonCode}.`;
  }
  const availableForCode = input.reasonCode === "AVAILABLE";
  if (input.isAvailable !== availableForCode) {
    return `isAvailable must be true only when reasonCode is AVAILABLE.`;
  }
  return null;
}

export function validateExplanation(
  text: string,
  isAvailable: boolean,
): string | null {
  if (typeof text !== "string" || text.trim() === "") {
    return "Explanation must be a non-empty string.";
  }
  if (text.length > 300) {
    return "Explanation must be at most 300 characters.";
  }
  const sentenceCount = text
    .trim()
    .split(/[.!?]+/)
    .filter((s) => s.trim().length > 0).length;
  if (sentenceCount > 2) {
    return "Explanation must be at most 2 sentences.";
  }
  if (/<[a-z][\s\S]*>/i.test(text) || /[*_#`~]/.test(text)) {
    return "Explanation must be plain text without HTML or markdown.";
  }
  const lower = text.toLowerCase();
  if (!isAvailable && lower.includes("is available")) {
    return 'Explanation must not say "is available" when the slot is unavailable.';
  }
  if (isAvailable && (lower.includes("unavailable") || lower.includes("not available"))) {
    return 'Explanation must not say "unavailable" or "not available" when the slot is available.';
  }
  return null;
}

export type MockExplainAdapter = (
  input: ExplainInput,
  mode: MockMode,
) => Promise<string>;

export async function mockExplainAdapter(
  input: ExplainInput,
  mode: MockMode,
): Promise<string> {
  await new Promise((resolve) => setTimeout(resolve, MOCK_LATENCY_MS));

  switch (mode) {
    case "timeout":
      await new Promise((resolve) => setTimeout(resolve, 10_000));
      return "";
    case "error":
      throw new Error("Mock adapter simulated error.");
    case "bad-output":
      return input.isAvailable
        ? "This room is not available for your requested time."
        : "This room is available for your requested time.";
    case "ok":
    default: {
      const { roomLabel, start, duration, isAvailable, reasonCode } = input;
      const end = start + duration;
      if (isAvailable) {
        return `${roomLabel} is free from ${start} to ${end} minutes. You can go ahead and book this slot.`;
      }
      const reasonText: Record<Exclude<ReasonCode, "AVAILABLE">, string> = {
        ROOM_BLOCKED: "the room is currently blocked",
        OVERLAP: "the requested slot overlaps an existing booking",
        START_NOT_AFTER_NOW: "the start time is not after the current time",
        INVALID_DURATION: "the duration is not between 1 and 120 minutes",
        INVALID_INPUT: "the provided times are not valid",
      };
      const reason = reasonText[reasonCode as Exclude<ReasonCode, "AVAILABLE">];
      return `${roomLabel} cannot be booked for this slot because ${reason}.`;
    }
  }
}

export async function explainAvailability(
  input: ExplainInput,
  adapterConfig: { mode: MockMode } = { mode: "ok" },
  timeoutMs: number = DEFAULT_TIMEOUT_MS,
): Promise<ExplainResult> {
  const inputError = validateExplainInput(input);
  if (inputError !== null) {
    return { explanation: fallbackExplanation(input.reasonCode), source: "fallback" };
  }

  try {
    const result = await Promise.race([
      mockExplainAdapter(input, adapterConfig.mode),
      new Promise<string>((_, reject) =>
        setTimeout(() => reject(new Error("Request timed out.")), timeoutMs),
      ),
    ]);

    const outputError = validateExplanation(result, input.isAvailable);
    if (outputError !== null) {
      return { explanation: fallbackExplanation(input.reasonCode), source: "fallback" };
    }

    return { explanation: result, source: "mock" };
  } catch {
    return { explanation: fallbackExplanation(input.reasonCode), source: "fallback" };
  }
}
