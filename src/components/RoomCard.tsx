import { Clock, Lock } from "lucide-react";
import { durationLabel, minutesToLabel } from "@/lib/format";
import type { Room } from "@/types";
import Timeline from "./Timeline";

interface RoomCardProps {
  room: Room;
  selected: boolean;
  now: number;
  candidateStart: number | null;
  candidateEnd: number | null;
  onSelect: (id: string) => void;
}

export default function RoomCard({
  room,
  selected,
  now,
  candidateStart,
  candidateEnd,
  onSelect,
}: RoomCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect(room.id)}
      className={[
        "w-full text-left rounded-xl border p-4 transition-all duration-200",
        selected
          ? "border-sky-500 ring-2 ring-sky-200 bg-white shadow-sm"
          : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm",
      ].join(" ")}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          {room.blocked ? (
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-rose-100 text-rose-600">
              <Lock size={16} />
            </span>
          ) : (
            <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-sky-100 text-sky-600">
              <Clock size={16} />
            </span>
          )}
          <div>
            <p className="text-sm font-semibold text-slate-800">{room.name}</p>
            <p className={`text-xs ${room.blocked ? "text-rose-500" : "text-slate-400"}`}>
              {room.blocked
                ? room.blockReason ?? "Blocked"
                : `${room.bookings.length} existing booking${room.bookings.length === 1 ? "" : "s"}`}
            </p>
          </div>
        </div>
        <span
          className={[
            "shrink-0 text-xs font-medium px-2.5 py-1 rounded-full",
            room.blocked
              ? "bg-rose-100 text-rose-600"
              : "bg-emerald-100 text-emerald-600",
          ].join(" ")}
        >
          {room.blocked ? "Blocked" : "Open"}
        </span>
      </div>

      <Timeline
        room={room}
        now={now}
        candidateStart={candidateStart}
        candidateEnd={candidateEnd}
      />

      {room.bookings.length > 0 && (
        <ul className="mt-3 space-y-1">
          {room.bookings.map((b) => (
            <li key={b.id} className="flex items-center justify-between text-xs text-slate-500">
              <span className="truncate">{b.label}</span>
              <span className="shrink-0 tabular-nums text-slate-400">
                {minutesToLabel(b.start)}–{minutesToLabel(b.end)} · {durationLabel(b.start, b.end)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </button>
  );
}
