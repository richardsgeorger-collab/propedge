"use client";

import { useState } from "react";
import { STAT_OPTIONS, type StatId, statOption } from "@/lib/stats";

export function PropForm({
  onAnalyze,
  loading,
}: {
  onAnalyze: (statId: StatId, line: number) => void;
  loading?: boolean;
}) {
  const [statId, setStatId] = useState<StatId>("pts");
  const [line, setLine] = useState("24.5");

  const parsed = Number(line);
  const valid = line.trim() !== "" && Number.isFinite(parsed) && parsed >= 0;
  const opt = statOption(statId);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || loading) return;
    onAnalyze(statId, parsed);
  }

  return (
    <form onSubmit={submit} className="panel flex h-full flex-col">
      <div className="border-b border-line px-4 py-3">
        <span className="eyebrow">Set the line</span>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-4">
        {/* Market */}
        <div>
          <label htmlFor="stat" className="eyebrow mb-2 block">
            Market
          </label>
          <div className="relative">
            <select
              id="stat"
              value={statId}
              onChange={(e) => setStatId(e.target.value as StatId)}
              disabled={loading}
              className="w-full appearance-none border border-line bg-surface-2 px-3 py-3 pr-9 text-sm text-ink focus:border-line-strong focus:outline-none disabled:opacity-50"
            >
              {STAT_OPTIONS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-faint">
              <ChevronIcon />
            </span>
          </div>
        </div>

        {/* Line */}
        <div>
          <label htmlFor="line" className="eyebrow mb-2 block">
            Prop line
          </label>
          <div className="flex items-stretch border border-line bg-surface-2 focus-within:border-line-strong">
            <span className="flex items-center border-r border-line px-3 font-mono text-xs uppercase tracking-wide text-faint">
              O/U
            </span>
            <input
              id="line"
              type="number"
              inputMode="decimal"
              step="0.5"
              min="0"
              value={line}
              disabled={loading}
              onChange={(e) => setLine(e.target.value)}
              placeholder="24.5"
              className="tnum w-full bg-transparent px-3 py-3 font-mono text-lg text-ink placeholder:text-faint focus:outline-none disabled:opacity-50"
            />
            <span className="flex items-center pr-3 font-mono text-xs uppercase tracking-wide text-muted">
              {opt.short}
            </span>
          </div>
        </div>

        <p className="font-mono text-[11px] leading-relaxed text-faint">
          {valid ? (
            <>
              Analyzing <span className="text-muted">{opt.label}</span> against a line of{" "}
              <span className="text-ink">{parsed}</span>.
            </>
          ) : (
            "Enter a number, e.g. 24.5"
          )}
        </p>

        <button
          type="submit"
          disabled={!valid || loading}
          className="group relative mt-auto flex items-center justify-center gap-2 border border-orange/60 bg-orange/10 px-4 py-3.5 font-mono text-sm font-medium uppercase tracking-wide text-orange transition-colors hover:bg-orange/20 disabled:cursor-not-allowed disabled:border-line disabled:bg-surface-2 disabled:text-faint"
        >
          {loading ? (
            <>
              <span className="h-3.5 w-3.5 animate-spin rounded-full border border-orange/40 border-t-orange" />
              Analyzing
            </>
          ) : (
            <>Analyze prop</>
          )}
        </button>
      </div>
    </form>
  );
}

function ChevronIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
