import type { AnalysisResult, Confidence, PropMetrics } from "@/lib/types";
import { statOption, type StatId } from "@/lib/stats";
import { VerdictBadge } from "./VerdictBadge";

const CONF_LEVEL: Record<Confidence, number> = { Low: 1, Medium: 2, High: 3 };

function ConfidenceMeter({ confidence }: { confidence: Confidence }) {
  const level = CONF_LEVEL[confidence];
  return (
    <div className="flex items-center gap-2">
      <span className="eyebrow">Confidence</span>
      <span className="flex items-center gap-1">
        {[1, 2, 3].map((i) => (
          <span
            key={i}
            className={`h-1.5 w-5 rounded-sm ${i <= level ? "bg-orange" : "bg-line-strong"}`}
          />
        ))}
      </span>
      <span className="font-mono text-xs text-muted">{confidence}</span>
    </div>
  );
}

function Metric({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="flex flex-col gap-1 px-3 py-2.5">
      <span className="eyebrow">{label}</span>
      <span className={`tnum font-mono text-base ${tone ?? "text-ink"}`}>{value}</span>
    </div>
  );
}

export function Recommendation({
  result,
  metrics,
  statId,
  line,
}: {
  result: AnalysisResult;
  metrics: PropMetrics;
  statId: StatId;
  line: number;
}) {
  const opt = statOption(statId);
  const edge = metrics.last10Avg - line;
  const edgeTone = edge > 0 ? "text-over" : edge < 0 ? "text-under" : "text-push";

  return (
    <div className="panel">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
        <span className="eyebrow">Recommendation</span>
        <ConfidenceMeter confidence={result.confidence} />
      </div>

      <div className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-3">
          <VerdictBadge verdict={result.verdict} size="lg" />
          <span className="font-mono text-sm text-muted">
            {opt.label} · O/U {line}
          </span>
        </div>

        <p className="mt-4 max-w-prose text-[15px] leading-relaxed text-ink/90">
          {result.reasoning}
        </p>

        {result.keyFactors.length > 0 && (
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {result.keyFactors.map((factor, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-muted">
                <span className="mt-1.5 h-1 w-1 shrink-0 bg-orange" />
                <span>{factor}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Supporting numbers — the data the read is built on */}
      <div className="grid grid-cols-2 divide-x divide-y divide-line border-t border-line sm:grid-cols-4 sm:divide-y-0">
        <Metric
          label="Hit rate"
          value={`${metrics.hits}/${metrics.window}`}
          tone="text-orange"
        />
        <Metric label="Season avg" value={String(metrics.seasonAvg)} />
        <Metric label="Last 5 avg" value={String(metrics.last5Avg)} />
        <Metric
          label="L10 vs line"
          value={`${edge > 0 ? "+" : ""}${edge.toFixed(1)}`}
          tone={edgeTone}
        />
      </div>
    </div>
  );
}
