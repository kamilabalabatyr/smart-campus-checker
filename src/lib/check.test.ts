import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { checkAvailability } from "./check.ts";
import { rooms } from "../data.ts";
import type { Room } from "../types.ts";

const NOW = 540;

function getRoom(id: string): Room {
  const room = rooms.find((r) => r.id === id);
  if (!room) throw new Error(`Missing fixture room: ${id}`);
  return room;
}

describe("checkAvailability", () => {
  it("rejects any booking in a blocked room (AC3)", () => {
    const room = getRoom("room-c303");
    const result = checkAvailability({ room, now: NOW, start: 700, duration: 60 });
    assert.equal(result.isAvailable, false);
    assert.equal(result.title, "Unavailable");
    assert.ok(room.blockReason);
    assert.ok(result.detail.includes(room.blockReason));
  });

  it("rejects an interval that overlaps an existing booking (AC4)", () => {
    const result = checkAvailability({ room: getRoom("room-a101"), now: NOW, start: 630, duration: 60 });
    assert.equal(result.isAvailable, false);
    assert.match(result.detail, /overlaps an existing booking: "Intro to CS Lecture"/);
  });

  it("allows an adjacent slot of 660+60 in Room A-101 (AC4, touching endpoints)", () => {
    const result = checkAvailability({ room: getRoom("room-a101"), now: NOW, start: 660, duration: 60 });
    assert.equal(result.reasonCode, "AVAILABLE");
    assert.equal(result.isAvailable, true);
  });

  it("allows an interval that ends exactly when a booking starts (AC4)", () => {
    const result = checkAvailability({ room: getRoom("room-a101"), now: 500, start: 540, duration: 60 });
    assert.equal(result.isAvailable, true);
  });

  it("reports an available slot without modifying fixtures (AC5)", () => {
    const result = checkAvailability({ room: getRoom("room-a101"), now: NOW, start: 700, duration: 60 });
    assert.equal(result.isAvailable, true);
    assert.equal(result.title, "Available");
  });

  it("leaves the room fixtures unchanged across every check (AC5)", () => {
    const snapshot = structuredClone(rooms);
    const slots = [
      { now: NOW, start: 500, duration: 60 },
      { now: NOW, start: 630, duration: 60 },
      { now: NOW, start: 660, duration: 60 },
      { now: NOW, start: 700, duration: 60 },
      { now: NOW, start: 700, duration: 120 },
    ];
    for (const room of rooms) {
      for (const slot of slots) {
        checkAvailability({ room, ...slot });
      }
    }
    assert.deepEqual(rooms, snapshot);
  });
});

describe("checkAvailability reasonCode", () => {
  it("returns ROOM_BLOCKED for a blocked room", () => {
    const result = checkAvailability({ room: getRoom("room-c303"), now: NOW, start: 700, duration: 60 });
    assert.equal(result.reasonCode, "ROOM_BLOCKED");
    assert.equal(result.isAvailable, false);
  });

  it("returns OVERLAP when the slot overlaps a fixture booking", () => {
    const result = checkAvailability({ room: getRoom("room-a101"), now: NOW, start: 630, duration: 60 });
    assert.equal(result.reasonCode, "OVERLAP");
    assert.equal(result.isAvailable, false);
  });

  it("returns AVAILABLE for a free slot", () => {
    const result = checkAvailability({ room: getRoom("room-a101"), now: NOW, start: 700, duration: 60 });
    assert.equal(result.reasonCode, "AVAILABLE");
    assert.equal(result.isAvailable, true);
  });
});
