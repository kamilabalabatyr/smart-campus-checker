import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  explainAvailability,
  validateExplainInput,
  validateExplanation,
  fallbackExplanation,
} from "./explain.ts";
import type { ExplainInput, ReasonCode } from "../types.ts";

const UNAVAILABLE_CODES: Exclude<ReasonCode, "AVAILABLE">[] = [
  "ROOM_BLOCKED",
  "START_NOT_AFTER_NOW",
  "INVALID_DURATION",
  "INVALID_INPUT",
  "OVERLAP",
];

function makeInput(overrides: Partial<ExplainInput> = {}): ExplainInput {
  return {
    roomLabel: "Room A101",
    start: 700,
    duration: 60,
    isAvailable: true,
    reasonCode: "AVAILABLE",
    ...overrides,
  };
}

describe("validateExplainInput", () => {
  it("rejects an empty roomLabel", () => {
    const err = validateExplainInput(makeInput({ roomLabel: "" }));
    assert.ok(err !== null);
    assert.match(err!, /roomLabel/);
  });

  it("rejects a roomLabel longer than 40 characters", () => {
    const err = validateExplainInput(makeInput({ roomLabel: "x".repeat(41) }));
    assert.ok(err !== null);
    assert.match(err!, /40/);
  });

  it("rejects a non-integer start", () => {
    const err = validateExplainInput(makeInput({ start: 5.5 as number }));
    assert.ok(err !== null);
    assert.match(err!, /start/);
  });

  it("rejects start out of range", () => {
    const err = validateExplainInput(makeInput({ start: 2000, duration: 60 }));
    assert.ok(err !== null);
    assert.match(err!, /start/);
  });

  it("rejects an unknown reasonCode", () => {
    const err = validateExplainInput(
      makeInput({ isAvailable: false, reasonCode: "UNKNOWN" as ReasonCode }),
    );
    assert.ok(err !== null);
    assert.match(err!, /Unknown reasonCode/);
  });

  it("rejects isAvailable true with a non-AVAILABLE reasonCode", () => {
    const err = validateExplainInput(
      makeInput({ isAvailable: true, reasonCode: "ROOM_BLOCKED" }),
    );
    assert.ok(err !== null);
    assert.match(err!, /isAvailable/);
  });

  it("accepts valid input", () => {
    const err = validateExplainInput(makeInput());
    assert.equal(err, null);
  });
});

describe("validateExplanation", () => {
  it("rejects empty text", () => {
    const err = validateExplanation("", true);
    assert.ok(err !== null);
  });

  it("rejects text over 300 characters", () => {
    const err = validateExplanation("x".repeat(301), true);
    assert.ok(err !== null);
    assert.match(err!, /300/);
  });

  it("rejects more than 2 sentences", () => {
    const err = validateExplanation("One. Two. Three.", true);
    assert.ok(err !== null);
    assert.match(err!, /2 sentences/);
  });

  it("rejects HTML tags", () => {
    const err = validateExplanation("<b>bold</b> text here.", true);
    assert.ok(err !== null);
    assert.match(err!, /plain text/);
  });

  it("rejects markdown formatting", () => {
    const err = validateExplanation("**bold** text here.", true);
    assert.ok(err !== null);
    assert.match(err!, /plain text/);
  });

  it('rejects "is available" when isAvailable is false', () => {
    const err = validateExplanation("The room is available now.", false);
    assert.ok(err !== null);
    assert.match(err!, /is available/);
  });

  it('rejects "unavailable" when isAvailable is true', () => {
    const err = validateExplanation("The room is unavailable.", true);
    assert.ok(err !== null);
    assert.match(err!, /unavailable|not available/);
  });

  it("accepts a valid explanation", () => {
    const err = validateExplanation("The room is free for your slot.", true);
    assert.equal(err, null);
  });
});

describe("fallbackExplanation", () => {
  it("returns a non-empty sentence for every reasonCode", () => {
    const allCodes: ReasonCode[] = ["AVAILABLE", ...UNAVAILABLE_CODES];
    for (const code of allCodes) {
      const text = fallbackExplanation(code);
      assert.ok(text.length > 0, `Fallback for ${code} was empty`);
      assert.ok(text.length <= 300, `Fallback for ${code} exceeded 300 chars`);
    }
  });
});

describe("explainAvailability", () => {
  it("returns a mock explanation in ok mode", async () => {
    const res = await explainAvailability(makeInput(), { mode: "ok" });
    assert.equal(res.source, "mock");
    assert.ok(res.explanation.length > 0);
  });

  it("falls back on timeout mode", async () => {
    const res = await explainAvailability(makeInput(), { mode: "timeout" }, 800);
    assert.equal(res.source, "fallback");
    assert.equal(res.explanation, fallbackExplanation("AVAILABLE"));
  });

  it("falls back on adapter error", async () => {
    const res = await explainAvailability(makeInput(), { mode: "error" });
    assert.equal(res.source, "fallback");
    assert.equal(res.explanation, fallbackExplanation("AVAILABLE"));
  });

  it("falls back on bad-output mode (contradicts status)", async () => {
    const res = await explainAvailability(makeInput(), { mode: "bad-output" });
    assert.equal(res.source, "fallback");
    assert.equal(res.explanation, fallbackExplanation("AVAILABLE"));
  });

  it("falls back on invalid input (empty roomLabel)", async () => {
    const res = await explainAvailability(
      makeInput({ roomLabel: "", isAvailable: false, reasonCode: "ROOM_BLOCKED" }),
      { mode: "ok" },
    );
    assert.equal(res.source, "fallback");
    assert.equal(res.explanation, fallbackExplanation("ROOM_BLOCKED"));
  });

  it("falls back on invalid input (too-long roomLabel)", async () => {
    const res = await explainAvailability(
      makeInput({ roomLabel: "x".repeat(41), isAvailable: false, reasonCode: "ROOM_BLOCKED" }),
      { mode: "ok" },
    );
    assert.equal(res.source, "fallback");
  });

  it("falls back on malformed start", async () => {
    const res = await explainAvailability(
      makeInput({ start: 5.5 as number, isAvailable: false, reasonCode: "INVALID_INPUT" }),
      { mode: "ok" },
    );
    assert.equal(res.source, "fallback");
  });

  it("produces an explanation that agrees with isAvailable for each unavailable reasonCode", async () => {
    for (const code of UNAVAILABLE_CODES) {
      const input = makeInput({
        roomLabel: "Room A101",
        start: 700,
        duration: 60,
        isAvailable: false,
        reasonCode: code,
      });
      const res = await explainAvailability(input, { mode: "ok" });
      const lower = res.explanation.toLowerCase();
      assert.ok(
        !lower.includes("is available"),
        `Explanation for ${code} incorrectly says "is available"`,
      );
      assert.ok(
        res.explanation.length > 0,
        `Explanation for ${code} was empty`,
      );
    }
  });

  it("produces a mock explanation that agrees with isAvailable for AVAILABLE", async () => {
    const input = makeInput({ isAvailable: true, reasonCode: "AVAILABLE" });
    const res = await explainAvailability(input, { mode: "ok" });
    assert.equal(res.source, "mock");
    const lower = res.explanation.toLowerCase();
    assert.ok(
      !lower.includes("unavailable") && !lower.includes("not available"),
      "Mock for AVAILABLE incorrectly says unavailable",
    );
  });

  it("never throws even with adversarial input", async () => {
    const bad = makeInput({
      roomLabel: "",
      start: NaN,
      duration: NaN,
      isAvailable: true,
      reasonCode: "AVAILABLE",
    });
    const res = await explainAvailability(bad, { mode: "error" });
    assert.ok(res.source === "fallback");
    assert.ok(res.explanation.length > 0);
  });
});
