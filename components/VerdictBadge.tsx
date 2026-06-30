import type { Verdict } from "@/lib/types";

const STYLES: Record<Verdict, { wrap: string; dot: string; label: string }> = {
  "Lean Over": {
    wrap: "border-over/40 bg-over-dim text-over",
    dot: "bg-over",
    label: "Lean Over",
  },
  "Lean Under": {
    wrap: "border-under/40 bg-under-dim text-under",
    dot: "bg-under",
    label: "Lean Under",
  },
  "Too Close to Call": {
    wrap: "border-line-strong bg-surface-2 text-push",
    dot: "bg-push",
    label: "Too Close to Call",
  },
};

export function VerdictBadge({
  verdict,
  size = "md",
}: {
  verdict: Verdict;
  size?: "md" | "lg";
}) {
  const s = STYLES[verdict];
  const scale =
    size === "lg"
      ? "px-4 py-2 text-lg gap-2.5"
      : "px-3 py-1.5 text-sm gap-2";
  return (
    <span
      className={`inline-flex items-center rounded-sm border font-mono font-medium uppercase tracking-wide ${scale} ${s.wrap}`}
    >
      <span className={`h-2 w-2 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}
