import { Sparkles, Loader2, Trash2, Info } from "lucide-react";
import type { ExplainResult, MockMode, ReasonCode } from "@/types";

interface ExplainPanelProps {
  reasonCode: ReasonCode;
  explanation: ExplainResult | null;
  explaining: boolean;
  mockMode: MockMode;
  onMockModeChange: (mode: MockMode) => void;
  onExplain: () => void;
  onClear: () => void;
}

const MOCK_MODE_LABELS: Record<MockMode, string> = {
  ok: "ok",
  timeout: "timeout",
  error: "error",
  "bad-output": "bad-output",
};

export default function ExplainPanel({
  reasonCode,
  explanation,
  explaining,
  mockMode,
  onMockModeChange,
  onExplain,
  onClear,
}: ExplainPanelProps) {
  const disabled = reasonCode === "INVALID_INPUT";

  const label = explanation?.source === "fallback"
    ? "Standard explanation"
    : "AI-generated explanation (mock) — does not change the booking status";

  return (
    <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExplain}
          disabled={disabled || explaining}
          className={[
            "inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all",
            disabled || explaining
              ? "cursor-not-allowed bg-slate-100 text-slate-400"
              : "bg-sky-600 text-white hover:bg-sky-700 active:scale-[0.98]",
          ].join(" ")}
        >
          {explaining ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <Sparkles size={16} />
          )}
          {explaining ? "Explaining..." : "Explain availability"}
        </button>

        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-400">Mock mode (testing)</label>
          <select
            value={mockMode}
            onChange={(e) => onMockModeChange(e.target.value as MockMode)}
            className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-600 focus:outline-none focus:ring-2 focus:ring-sky-200"
          >
            {(Object.keys(MOCK_MODE_LABELS) as MockMode[]).map((m) => (
              <option key={m} value={m}>
                {MOCK_MODE_LABELS[m]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {explanation && (
        <div className="mt-3 rounded-lg border border-sky-100 bg-sky-50/60 p-3">
          <div className="flex items-start gap-2">
            <Info size={15} className="mt-0.5 shrink-0 text-sky-500" />
            <div className="flex-1">
              <p className="text-xs font-medium text-sky-700">{label}</p>
              <p className="mt-1 text-sm text-slate-700">{explanation.explanation}</p>
            </div>
            <button
              type="button"
              onClick={onClear}
              className="shrink-0 rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              aria-label="Clear explanation"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
