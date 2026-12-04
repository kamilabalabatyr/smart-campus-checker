import { durationLabel } from "@/lib/format";
import { MAX_BOOKING_MINUTES } from "@/lib/validate";

interface TimeFieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  helper: string;
  invalid: boolean;
}

function TimeField({ label, value, onChange, helper, invalid }: TimeFieldProps) {
  return (
    <div className="flex-1">
      <label className="block text-xs font-medium text-slate-500 mb-1">{label}</label>
      <div className="relative">
        <input
          type="number"
          inputMode="numeric"
          min={0}
          max={1440}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={[
            "w-full rounded-lg border px-3 py-2.5 text-sm tabular-nums focus:outline-none focus:ring-2 transition-all",
            invalid
              ? "border-rose-300 bg-rose-50 focus:ring-rose-200 text-rose-900"
              : "border-slate-200 bg-white focus:ring-sky-200 text-slate-800",
          ].join(" ")}
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 pointer-events-none">
          min
        </span>
      </div>
      <p className={`text-xs mt-1 ${invalid ? "text-rose-500" : "text-slate-400"}`}>{helper}</p>
    </div>
  );
}

interface CheckerFormProps {
  nowValue: string;
  startValue: string;
  durationValue: string;
  onNowChange: (v: string) => void;
  onStartChange: (v: string) => void;
  onDurationChange: (v: string) => void;
  proposedEnd: number | null;
  invalid: string[];
}

export default function CheckerForm({
  nowValue,
  startValue,
  durationValue,
  onNowChange,
  onStartChange,
  onDurationChange,
  proposedEnd,
  invalid,
}: CheckerFormProps) {
  const hasError = invalid.length > 0;

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-slate-500 mb-1">Current time (now)</label>
        <div className="relative">
          <input
            type="number"
            inputMode="numeric"
            min={0}
            max={1440}
            value={nowValue}
            onChange={(e) => onNowChange(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-sky-200 transition-all"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 pointer-events-none">
            min
          </span>
        </div>
        <p className="text-xs mt-1 text-slate-400">Minutes from midnight (0–1440). The candidate start must be after this.</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <TimeField
          label="Start"
          value={startValue}
          onChange={onStartChange}
          helper="≥ 0 and after now"
          invalid={invalid.includes("start")}
        />
        <TimeField
          label="Duration (min)"
          value={durationValue}
          onChange={onDurationChange}
          helper={`1–${MAX_BOOKING_MINUTES} min, ends by 1440`}
          invalid={invalid.includes("duration")}
        />
      </div>

      {proposedEnd != null && !hasError && (
        <div className="flex items-center justify-between rounded-lg bg-slate-50 border border-slate-200 px-3 py-2.5">
          <span className="text-xs text-slate-500">Proposed slot</span>
          <span className="text-sm font-semibold text-slate-700 tabular-nums">
            {durationLabel(0, proposedEnd - Number(startValue || 0))} · ends at {proposedEnd} min
          </span>
        </div>
      )}
    </div>
  );
}
