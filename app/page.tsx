"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PlayerSearch } from "@/components/PlayerSearch";
import { PlayerCard } from "@/components/PlayerCard";
import { PropForm } from "@/components/PropForm";
import { Recommendation } from "@/components/Recommendation";
import { GamesChart } from "@/components/GamesChart";
import { StatTable } from "@/components/StatTable";
import { Disclaimer } from "@/components/Disclaimer";
import type {
  AnalysisResult,
  PlayerBundle,
  PlayerLite,
  PropMetrics,
} from "@/lib/types";
import type { StatId } from "@/lib/stats";

const QUICK_PICKS = ["LeBron James", "Nikola Jokic", "Anthony Edwards", "Jayson Tatum"];

interface Analysis {
  result: AnalysisResult;
  metrics: PropMetrics;
  statId: StatId;
  line: number;
}

const reveal = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
};

export default function Home() {
  const [bundle, setBundle] = useState<PlayerBundle | null>(null);
  const [loadingPlayer, setLoadingPlayer] = useState(false);
  const [playerError, setPlayerError] = useState<string | null>(null);

  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);

  async function loadPlayer(player: PlayerLite) {
    setLoadingPlayer(true);
    setPlayerError(null);
    setBundle(null);
    setAnalysis(null);
    setAnalyzeError(null);
    try {
      const res = await fetch(`/api/player?id=${player.id}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not load player.");
      setBundle(data.bundle as PlayerBundle);
    } catch (err) {
      setPlayerError((err as Error).message);
    } finally {
      setLoadingPlayer(false);
    }
  }

  async function quickPick(name: string) {
    setLoadingPlayer(true);
    setPlayerError(null);
    setBundle(null);
    setAnalysis(null);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(name)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Search failed.");
      const top = (data.players as PlayerLite[])?.[0];
      if (!top) throw new Error(`No match found for ${name}.`);
      await loadPlayer(top);
    } catch (err) {
      setPlayerError((err as Error).message);
      setLoadingPlayer(false);
    }
  }

  async function analyze(statId: StatId, line: number) {
    if (!bundle) return;
    setAnalyzing(true);
    setAnalyzeError(null);
    setAnalysis(null);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bundle, statId, line }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Analysis failed.");
      setAnalysis({
        result: data.result as AnalysisResult,
        metrics: data.metrics as PropMetrics,
        statId,
        line,
      });
    } catch (err) {
      setAnalyzeError((err as Error).message);
    } finally {
      setAnalyzing(false);
    }
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-orange/30 bg-base/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 items-center justify-center bg-orange font-mono text-sm font-bold text-base">
              P
            </span>
            <span className="font-mono text-sm font-semibold uppercase tracking-label text-ink">
              Prop<span className="text-orange">Edge</span>
            </span>
            <span className="hidden font-mono text-[10px] uppercase tracking-label text-faint sm:inline">
              / NBA Prop Analysis
            </span>
          </div>
          <Disclaimer variant="compact" />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14">
        {/* Hero + search */}
        <section className="mx-auto max-w-2xl text-center">
          <div className="mb-3 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-label text-faint">
            <span className="h-1.5 w-1.5 animate-ticker-blink rounded-full bg-orange" />
            Live game-log analysis
          </div>
          <h1 className="text-balance text-4xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-5xl">
            Read the line.
          </h1>
          <p className="mx-auto mt-4 max-w-md text-pretty text-[15px] leading-relaxed text-muted">
            Pull any NBA player&apos;s recent form, set a prop line, and get a measured
            over/under read built on the last 10 games and season averages.
          </p>

          <div className="mt-8 text-left">
            <PlayerSearch onSelect={loadPlayer} busy={loadingPlayer} />
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 text-left">
            <span className="font-mono text-[10px] uppercase tracking-label text-faint">
              Try
            </span>
            {QUICK_PICKS.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => quickPick(name)}
                disabled={loadingPlayer}
                className="border border-line px-2.5 py-1 font-mono text-[11px] text-muted transition-colors hover:border-line-strong hover:text-ink disabled:opacity-40"
              >
                {name}
              </button>
            ))}
          </div>
        </section>

        {/* Player error */}
        {playerError && (
          <div className="mx-auto mt-8 max-w-2xl border border-under/40 bg-under-dim px-4 py-3 text-sm text-under">
            {playerError}
          </div>
        )}

        {/* Loading skeleton for player */}
        {loadingPlayer && (
          <div className="mt-10 animate-pulse">
            <div className="h-36 border border-line bg-surface" />
          </div>
        )}

        {/* Player + prop input */}
        <AnimatePresence mode="wait">
          {bundle && !loadingPlayer && (
            <motion.section
              key={bundle.player.id}
              {...reveal}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="mt-10 grid gap-4 lg:grid-cols-3"
            >
              <div className="lg:col-span-2">
                <PlayerCard bundle={bundle} />
              </div>
              <div className="lg:col-span-1">
                <PropForm onAnalyze={analyze} loading={analyzing} />
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Analyze error */}
        {analyzeError && (
          <div className="mt-4 border border-under/40 bg-under-dim px-4 py-3 text-sm text-under">
            {analyzeError}
          </div>
        )}

        {/* Analyzing placeholder */}
        {analyzing && !analysis && (
          <div className="mt-4 flex items-center gap-3 border border-line bg-surface px-4 py-5 font-mono text-sm text-muted">
            <span className="h-3.5 w-3.5 animate-spin rounded-full border border-line-strong border-t-orange" />
            Running the read on {bundle?.player.lastName}&apos;s recent games…
          </div>
        )}

        {/* Results */}
        <AnimatePresence>
          {analysis && bundle && (
            <motion.section
              key={`${analysis.statId}-${analysis.line}`}
              initial="initial"
              animate="animate"
              className="mt-4 space-y-4"
            >
              <motion.div {...reveal} transition={{ duration: 0.3, delay: 0 }}>
                <Recommendation
                  result={analysis.result}
                  metrics={analysis.metrics}
                  statId={analysis.statId}
                  line={analysis.line}
                />
              </motion.div>
              <motion.div {...reveal} transition={{ duration: 0.3, delay: 0.08 }}>
                <GamesChart
                  metrics={analysis.metrics}
                  statId={analysis.statId}
                  line={analysis.line}
                />
              </motion.div>
              <motion.div {...reveal} transition={{ duration: 0.3, delay: 0.16 }}>
                <StatTable games={bundle.games} statId={analysis.statId} line={analysis.line} />
              </motion.div>
              <motion.div {...reveal} transition={{ duration: 0.3, delay: 0.24 }}>
                <Disclaimer />
              </motion.div>
            </motion.section>
          )}
        </AnimatePresence>

        {/* Empty-state footer disclaimer when no analysis yet */}
        {!analysis && (
          <div className="mt-14">
            <Disclaimer />
          </div>
        )}
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 py-6 sm:flex-row sm:items-center sm:px-6">
          <span className="font-mono text-[11px] text-faint">
            PropEdge · Stats via balldontlie · Analysis by Claude (claude-sonnet-4-6)
          </span>
          <span className="font-mono text-[10px] uppercase tracking-label text-faint">
            Not affiliated with the NBA
          </span>
        </div>
      </footer>
    </div>
  );
}
