import { minutesToLabel } from "@/lib/format";
import { DAY_MINUTES } from "@/lib/check";
import type { Room } from "@/types";

interface TimelineProps {
  room: Room;
  now?: number;
  candidateStart?: number | null;
  candidateEnd?: number | null;
}

export default function Timeline({ room, now, candidateStart, candidateEnd }: TimelineProps) {
  const ticks = [0, 180, 360, 540, 720, 900, 1080, 1260, 1440];

  function pct(min: number): number {
    return (min / DAY_MINUTES) * 100;
  }

  return (
    <div className="select-none">
      <div className="relative h-12 rounded-md bg-slate-100 ring-1 ring-slate-200 overflow-hidden">
        {/* Existing bookings */}
        {room.bookings.map((b) => (
          <div
            key={b.id}
            className="absolute top-0 bottom-0 bg-slate-400/80 flex items-center justify-center"
            style={{ left: `${pct(b.start)}%`, width: `${pct(b.end - b.start)}%` }}
            title={`${b.label}: ${minutesToLabel(b.start)}–${minutesToLabel(b.end)}`}
          >
            <span className="text-[10px] text-white font-medium truncate px-1">
              {minutesToLabel(b.start)}–{minutesToLabel(b.end)}
            </span>
          </div>
        ))}

        {/* Current time marker */}
        {typeof now === "number" && now >= 0 && now <= DAY_MINUTES && (
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-amber-400"
            style={{ left: `${pct(now)}%` }}
            title={`Now: ${minutesToLabel(now)}`}
          >
            <div className="absolute -top-0 left-1/2 -translate-x-1/2 -translate-y-full text-[9px] text-amber-600 font-semibold whitespace-nowrap">
              now
            </div>
          </div>
        )}

        {/* Candidate interval */}
        {candidateStart != null && candidateEnd != null && candidateStart < candidateEnd &&
          candidateStart >= 0 && candidateEnd <= DAY_MINUTES && (
          <div
            className="absolute top-0 bottom-0 border-2 border-dashed border-sky-500 bg-sky-400/30"
            style={{ left: `${pct(candidateStart)}%`, width: `${pct(candidateEnd - candidateStart)}%` }}
            title="Your proposed slot"
          >
            <div className="absolute bottom-0 left-0 right-0 text-center text-[9px] text-sky-700 font-semibold">
              you
            </div>
          </div>
        )}

        {/* Blocked overlay */}
        {room.blocked && (
          <div className="absolute inset-0 bg-slate-900/15 flex items-center justify-center">
            <span className="text-[11px] font-semibold text-slate-700 uppercase tracking-wide">
              Blocked
            </span>
          </div>
        )}
      </div>

      {/* Tick labels */}
      <div className="relative mt-1.5 h-4">
        {ticks.map((t) => (
          <span
            key={t}
            className="absolute text-[10px] text-slate-400 -translate-x-1/2"
            style={{ left: `${pct(t)}%` }}
          >
            {minutesToLabel(t)}
          </span>
        ))}
      </div>
    </div>
  );
}
