import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { validateInput } from "./validate.ts";

const NOW = 540;

describe("validateInput", () => {
  it("accepts a valid slot", () => {
    assert.equal(validateInput(NOW, 700, 60), null);
  });

  it("accepts the maximum duration of 120 minutes", () => {
    assert.equal(validateInput(NOW, 700, 120), null);
  });

  it("rejects duration 0 with INVALID_DURATION", () => {
    const error = validateInput(NOW, 700, 0);
    assert.ok(error);
    assert.equal(error.reasonCode, "INVALID_DURATION");
  });

  it("rejects duration 121 with INVALID_DURATION", () => {
    const error = validateInput(NOW, 700, 121);
    assert.ok(error);
    assert.equal(error.reasonCode, "INVALID_DURATION");
  });

  it("shows the entered value in the message for duration 121 (#2)", () => {
    const error = validateInput(NOW, 700, 121);
    assert.ok(error);
    assert.equal(error.reasonCode, "INVALID_DURATION");
    assert.equal(error.message, "Duration must be between 1 and 120 minutes. You entered 121.");
  });

  it("shows the entered value in the message for duration 0 (#2)", () => {
    const error = validateInput(NOW, 700, 0);
    assert.ok(error);
    assert.equal(error.reasonCode, "INVALID_DURATION");
    assert.equal(error.message, "Duration must be between 1 and 120 minutes. You entered 0.");
  });

  it("still accepts the boundary duration 120 (#2)", () => {
    assert.equal(validateInput(NOW, 700, 120), null);
  }); 

  it("rejects a start equal to now with START_NOT_AFTER_NOW", () => {
    const error = validateInput(NOW, NOW, 60);
    assert.ok(error);
    assert.equal(error.reasonCode, "START_NOT_AFTER_NOW");
  });

  it("rejects a start before now with START_NOT_AFTER_NOW", () => {
    const error = validateInput(NOW, 500, 60);
    assert.ok(error);
    assert.equal(error.reasonCode, "START_NOT_AFTER_NOW");
  });

  it("rejects a non-numeric start with INVALID_INPUT", () => {
    const error = validateInput(NOW, NaN, 60);
    assert.ok(error);
    assert.equal(error.reasonCode, "INVALID_INPUT");
  });

  it("rejects a non-numeric duration with INVALID_INPUT", () => {
    const error = validateInput(NOW, 700, Infinity);
    assert.ok(error);
    assert.equal(error.reasonCode, "INVALID_INPUT");
  });

  it("rejects a non-numeric now with INVALID_INPUT", () => {
    const error = validateInput(NaN, 700, 60);
    assert.ok(error);
    assert.equal(error.reasonCode, "INVALID_INPUT");
  });

  it("rejects a start below 0 with INVALID_INPUT", () => {
    const error = validateInput(NOW, -10, 60);
    assert.ok(error);
    assert.equal(error.reasonCode, "INVALID_INPUT");
  });

  it("rejects a start above 1440 with INVALID_INPUT", () => {
    const error = validateInput(NOW, 1500, 60);
    assert.ok(error);
    assert.equal(error.reasonCode, "INVALID_INPUT");
  });

  it("rejects start + duration > 1440 with INVALID_INPUT", () => {
    const error = validateInput(NOW, 1400, 60);
    assert.ok(error);
    assert.equal(error.reasonCode, "INVALID_INPUT");
  });

  it("checks duration before start-after-now (duration 0 at start <= now)", () => {
    const error = validateInput(NOW, 500, 0);
    assert.ok(error);
    assert.equal(error.reasonCode, "INVALID_DURATION");
  });

  it("every validation error carries a visible message", () => {
    const errors = [
      validateInput(NaN, 700, 60),
      validateInput(NOW, -10, 60),
      validateInput(NOW, 1400, 60),
      validateInput(NOW, 700, 0),
      validateInput(NOW, 500, 60),
    ];
    for (const error of errors) {
      assert.ok(error);
      assert.match(error.message, /\S/);
    }
  });
});
