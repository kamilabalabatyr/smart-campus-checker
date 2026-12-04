import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import type { CheckResult } from "@/types";

type BannerStyle = "ok" | "invalid" | "unavailable";

const STYLES: Record<BannerStyle, { border: string; bg: string; icon: string; title: string; detail: string }> = {
  ok: {
    border: "border-emerald-200 bg-emerald-50",
    icon: "text-emerald-600",
    title: "text-emerald-700",
    detail: "text-emerald-600/80",
    bg: "",
  },
  invalid: {
    border: "border-amber-200 bg-amber-50",
    icon: "text-amber-600",
    title: "text-amber-700",
    detail: "text-amber-600/90",
    bg: "",
  },
  unavailable: {
    border: "border-rose-200 bg-rose-50",
    icon: "text-rose-600",
    title: "text-rose-700",
    detail: "text-rose-600/80",
    bg: "",
  },
};

export default function ResultBanner({ result }: { result: CheckResult }) {
  if (!result) return null;

  const style: BannerStyle =
    result.level === "ok"
      ? "ok"
      : result.reasonCode === "ROOM_BLOCKED" || result.reasonCode === "OVERLAP"
        ? "unavailable"
        : "invalid";
  const s = STYLES[style];
  const Icon = style === "ok" ? CheckCircle2 : style === "invalid" ? AlertTriangle : XCircle;

  return (
    <div
      className={[
        "flex items-start gap-3 rounded-xl border p-4 transition-all duration-300",
        s.border,
      ].join(" ")}
      role="status"
      aria-live="polite"
    >
      <span className={s.icon}>
        <Icon size={22} />
      </span>
      <div>
        <p className={`text-base font-semibold ${s.title}`}>
          {result.title}
        </p>
        <p className={`text-sm mt-0.5 ${s.detail}`}>
          {result.detail}
        </p>
      </div>
      <span className={`ml-auto self-center text-3xl font-bold ${s.title} opacity-20 select-none hidden sm:block`}>
        {style === "ok" ? "✓" : style === "invalid" ? "!" : "✕"}
      </span>
    </div>
  );
}
