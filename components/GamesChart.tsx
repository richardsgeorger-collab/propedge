"use client";

import {
  Bar,
  BarChart,
  Cell,
  LabelList,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PropMetrics } from "@/lib/types";
import { statOption, type StatId } from "@/lib/stats";

const COLORS = {
  over: "#22c55e",
  under: "#ef4444",
  push: "#9ca3af",
};

interface Datum {
  label: string;
  date: string;
  opponent: string;
  homeAway: "home" | "away";
  min: number;
  value: number;
  state: "over" | "under" | "push";
}

function colorFor(d: Datum): string {
  return COLORS[d.state];
}

function ChartTooltip({
  active,
  payload,
  short,
  line,
}: {
  active?: boolean;
  payload?: { payload: Datum }[];
  short: string;
  line: number;
}) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  const diff = d.value - line;
  return (
    <div className="border border-line-strong bg-base px-3 py-2 shadow-xl shadow-black/70">
      <div className="font-mono text-[11px] text-muted">
        {d.date} · {d.homeAway === "home" ? "vs" : "@"} {d.opponent} · {d.min}min
      </div>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="tnum font-mono text-lg text-ink">{d.value}</span>
        <span className="font-mono text-[11px] uppercase tracking-wide text-faint">{short}</span>
        <span
          className="ml-auto font-mono text-[11px]"
          style={{ color: colorFor(d) }}
        >
          {d.state === "push" ? "PUSH" : `${diff > 0 ? "+" : ""}${diff.toFixed(1)}`}
        </span>
      </div>
    </div>
  );
}

export function GamesChart({
  metrics,
  statId,
  line,
}: {
  metrics: PropMetrics;
  statId: StatId;
  line: number;
}) {
  const opt = statOption(statId);

  // Oldest -> newest reads left -> right.
  const data: Datum[] = [...metrics.games]
    .reverse()
    .map((g): Datum => ({
      label: `${g.homeAway === "home" ? "vs" : "@"}${g.opponent}`,
      date: g.date,
      opponent: g.opponent,
      homeAway: g.homeAway,
      min: g.min,
      value: g.value,
      state: g.push ? "push" : g.over ? "over" : "under",
    }));

  const maxValue = Math.max(line, ...data.map((d) => d.value), 1);
  const yMax = Math.ceil(maxValue * 1.18);

  return (
    <div className="panel">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3">
        <span className="eyebrow">
          Last {metrics.window} games · {opt.short} vs {line}
        </span>
        <span className="flex items-center gap-2 font-mono text-xs">
          <span className="text-over">{metrics.hits} OVER</span>
          <span className="text-faint">/</span>
          <span className="text-under">{metrics.window - metrics.hits} UNDER</span>
        </span>
      </div>

      <div className="px-2 py-4 sm:px-4">
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data} margin={{ top: 18, right: 8, bottom: 4, left: 0 }} barCategoryGap="22%">
            <YAxis
              domain={[0, yMax]}
              width={28}
              tick={{ fill: "#5c5c5c", fontSize: 10, fontFamily: "var(--font-jetbrains)" }}
              axisLine={false}
              tickLine={false}
              tickCount={4}
            />
            <XAxis
              dataKey="label"
              tick={{ fill: "#8c8c8c", fontSize: 10, fontFamily: "var(--font-jetbrains)" }}
              axisLine={{ stroke: "#272727" }}
              tickLine={false}
              interval={0}
            />
            <Tooltip
              cursor={{ fill: "rgba(255,255,255,0.03)" }}
              content={<ChartTooltip short={opt.short} line={line} />}
            />
            <ReferenceLine
              y={line}
              stroke="#f97316"
              strokeWidth={1.5}
              strokeDasharray="5 4"
              label={{
                value: `LINE ${line}`,
                position: "right",
                fill: "#f97316",
                fontSize: 10,
                fontFamily: "var(--font-jetbrains)",
              }}
            />
            <Bar dataKey="value" radius={0} maxBarSize={46} isAnimationActive>
              {data.map((d, i) => (
                <Cell key={i} fill={colorFor(d)} fillOpacity={0.85} />
              ))}
              <LabelList
                dataKey="value"
                position="top"
                fill="#8c8c8c"
                fontSize={10}
                fontFamily="var(--font-jetbrains)"
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
