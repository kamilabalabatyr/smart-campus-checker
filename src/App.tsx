import { useMemo, useState, useCallback, useEffect, useRef } from "react";
import { Building2, Search } from "lucide-react";
import { rooms } from "@/data";
import { checkAvailability, DAY_MINUTES } from "@/lib/check";
import { validateInput } from "@/lib/validate";
import { explainAvailability } from "@/lib/explain";
import type { CheckResult, ExplainResult, MockMode } from "@/types";
import RoomCard from "@/components/RoomCard";
import CheckerForm from "@/components/CheckerForm";
import ResultBanner from "@/components/ResultBanner";
import ExplainPanel from "@/components/ExplainPanel";

function parseNum(v: string): number | null {
  if (v.trim() === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export default function App() {
  const [selectedId, setSelectedId] = useState(rooms[0].id);
  const [nowValue, setNowValue] = useState("540");
  const [startValue, setStartValue] = useState("700");
  const [durationValue, setDurationValue] = useState("60");

  const now = parseNum(nowValue);
  const start = parseNum(startValue);
  const duration = parseNum(durationValue);

  const selectedRoom = rooms.find((r) => r.id === selectedId) ?? rooms[0];

  const invalidFields: string[] = [];
  if (now == null) invalidFields.push("now");
  if (start == null || start < 0 || start >= DAY_MINUTES) invalidFields.push("start");
  if (duration == null || duration < 1) invalidFields.push("duration");

  const { result, validationMessage } = useMemo(() => {
    if (now == null || start == null || duration == null) {
      return {
        result: null,
        validationMessage: "Enter a current time, start, and duration to check availability.",
      };
    }
    const error = validateInput(now, start, duration);
    if (error) {
      return { result: null, validationMessage: error.message };
    }
    return {
      result: checkAvailability({ room: selectedRoom, now, start, duration }),
      validationMessage: null,
    };
  }, [selectedRoom, now, start, duration]);

  const banner: CheckResult | null = result ?? {
    level: "warning",
    title: "Invalid input",
    detail: validationMessage ?? "",
    reasonCode: "INVALID_INPUT",
    isAvailable: false,
  };

  const proposedEnd = start != null && duration != null ? start + duration : null;

  const [mockMode, setMockMode] = useState<MockMode>("ok");
  const [explanation, setExplanation] = useState<ExplainResult | null>(null);
  const [explaining, setExplaining] = useState(false);
  const explainKey = `${selectedId}|${nowValue}|${startValue}|${durationValue}`;
  const explainReqId = useRef(0);

  const handleExplain = useCallback(() => {
    if (now == null || start == null || duration == null || result == null) return;
    const reqId = ++explainReqId.current;
    setExplaining(true);
    explainAvailability(
      {
        roomLabel: selectedRoom.name,
        start,
        duration,
        isAvailable: result.isAvailable,
        reasonCode: result.reasonCode,
      },
      { mode: mockMode },
    ).then((res) => {
      if (explainReqId.current !== reqId) return;
      setExplanation(res);
      setExplaining(false);
    });
  }, [now, start, duration, selectedRoom.name, result, mockMode]);

  const clearExplanation = useCallback(() => setExplanation(null), []);

  useEffect(() => {
    explainReqId.current++;
    setExplanation(null);
    setExplaining(false);
  }, [explainKey]);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-3">
          <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-sky-600 text-white">
            <Building2 size={20} />
          </span>
          <div>
            <h1 className="text-lg font-bold text-slate-800 leading-tight">
              Smart Campus Room Availability
            </h1>
            <p className="text-xs text-slate-400">
              Check whether a room can be booked for your desired time slot
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 lg:py-8">
        {/* Legend */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-6 text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm bg-slate-400" /> Existing booking
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm border-2 border-dashed border-sky-500 bg-sky-400/30" />
            Your proposed slot
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-0.5 h-3 bg-amber-400" /> Current time
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: room selection */}
          <section>
            <h2 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
              <span className="flex items-center justify-center w-5 h-5 rounded-full bg-slate-200 text-slate-600 text-[10px] font-bold">
                1
              </span>
              Select a room
            </h2>
            <div className="space-y-3">
              {rooms.map((room) => (
                <RoomCard
                  key={room.id}
                  room={room}
                  selected={room.id === selectedId}
                  now={now ?? -1}
                  candidateStart={start}
                  candidateEnd={proposedEnd}
                  onSelect={setSelectedId}
                />
              ))}
            </div>
          </section>

          {/* Right: form + result */}
          <section>
            <h2 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
              <span className="flex items-center justify-center w-5 h-5 rounded-full bg-slate-200 text-slate-600 text-[10px] font-bold">
                2
              </span>
              Enter your time slot
            </h2>

            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <CheckerForm
                nowValue={nowValue}
                startValue={startValue}
                durationValue={durationValue}
                onNowChange={setNowValue}
                onStartChange={setStartValue}
                onDurationChange={setDurationValue}
                proposedEnd={proposedEnd}
                invalid={invalidFields}
              />
            </div>

            <div className="mt-4">
              <h3 className="text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                <Search size={15} className="text-slate-400" />
                Result
              </h3>
              <ResultBanner result={banner} />
            </div>

            <ExplainPanel
              reasonCode={banner.reasonCode}
              explanation={explanation}
              explaining={explaining}
              mockMode={mockMode}
              onMockModeChange={setMockMode}
              onExplain={handleExplain}
              onClear={clearExplanation}
            />

            {/* Rules reference */}
            <details className="mt-4 group">
              <summary className="cursor-pointer text-xs font-medium text-slate-500 hover:text-slate-700 select-none">
                Booking rules
              </summary>
              <ul className="mt-2 space-y-1 text-xs text-slate-400 pl-4">
                <li>• Times are in minutes from midnight (0–1440).</li>
                <li>• Start must be after the current time; duration must be 1–120 minutes.</li>
                <li>• The slot must end by 1440 (midnight).</li>
                <li>• Blocked rooms cannot be booked.</li>
                <li>• Slots that overlap existing bookings are rejected; touching endpoints are fine.</li>
              </ul>
            </details>
          </section>
        </div>
      </main>

      <footer className="max-w-5xl mx-auto px-4 sm:px-6 py-6 text-center">
        <p className="text-xs text-slate-300">
          Fictional sample data · No real bookings are created or modified
        </p>
      </footer>
    </div>
  );
}
