export interface Booking {
  id: string;
  label: string;
  start: number; // minutes from midnight (0–1440)
  end: number;
}

export interface Room {
  id: string;
  name: string;
  blocked: boolean;
  blockReason?: string;
  bookings: Booking[];
}

export interface CheckInput {
  room: Room;
  now: number; // current time in minutes
  start: number;
  duration: number;
}

export type CheckLevel = "ok" | "error" | "warning";

export type ReasonCode =
  | "AVAILABLE"
  | "ROOM_BLOCKED"
  | "OVERLAP"
  | "START_NOT_AFTER_NOW"
  | "INVALID_DURATION"
  | "INVALID_INPUT";

export type ValidationReasonCode =
  | "START_NOT_AFTER_NOW"
  | "INVALID_DURATION"
  | "INVALID_INPUT";

export interface CheckResult {
  level: CheckLevel;
  title: string;
  detail: string;
  reasonCode: ReasonCode;
  isAvailable: boolean;
}

export interface ValidationError {
  reasonCode: ValidationReasonCode;
  message: string;
}

export type MockMode = "ok" | "timeout" | "error" | "bad-output";

export interface ExplainInput {
  roomLabel: string;
  start: number;
  duration: number;
  isAvailable: boolean;
  reasonCode: ReasonCode;
}

export interface ExplainResult {
  explanation: string;
  source: "mock" | "fallback";
}
