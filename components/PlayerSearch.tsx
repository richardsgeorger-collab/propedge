"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { PlayerLite } from "@/lib/types";

export function PlayerSearch({
  onSelect,
  busy,
}: {
  onSelect: (player: PlayerLite) => void;
  busy?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PlayerLite[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [active, setActive] = useState(-1);

  const rootRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Debounced search
  useEffect(() => {
    const term = query.trim();
    if (term.length < 2) {
      setResults([]);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    const handle = setTimeout(async () => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(term)}`, {
          signal: controller.signal,
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Search failed.");
        setResults(data.players ?? []);
        setActive(-1);
        setError(null);
        setOpen(true);
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setError((err as Error).message);
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(handle);
  }, [query]);

  // Close on outside click
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  function pick(player: PlayerLite) {
    onSelect(player);
    setQuery(`${player.firstName} ${player.lastName}`);
    setOpen(false);
    setResults([]);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (!open || results.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (i + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (i - 1 + results.length) % results.length);
    } else if (e.key === "Enter" && active >= 0) {
      e.preventDefault();
      pick(results[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <label htmlFor="player-search" className="eyebrow mb-2 block">
        Search player
      </label>

      <div className="group relative flex items-center border border-line bg-surface focus-within:border-line-strong">
        <span className="pl-4 pr-3 text-faint">
          <SearchIcon />
        </span>
        <input
          id="player-search"
          type="text"
          autoComplete="off"
          spellCheck={false}
          disabled={busy}
          value={query}
          placeholder="e.g. LeBron James"
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          onKeyDown={onKeyDown}
          className="w-full bg-transparent py-3.5 pr-4 text-base text-ink placeholder:text-faint focus:outline-none disabled:opacity-50"
        />
        {loading && (
          <span className="pr-4">
            <span className="block h-3.5 w-3.5 animate-spin rounded-full border border-line-strong border-t-orange" />
          </span>
        )}
      </div>

      <AnimatePresence>
        {open && (results.length > 0 || error) && (
          <motion.ul
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.14, ease: "easeOut" }}
            className="absolute z-20 mt-1.5 max-h-80 w-full overflow-auto border border-line-strong bg-surface shadow-2xl shadow-black/60"
          >
            {error && (
              <li className="px-4 py-3 font-mono text-xs text-under">{error}</li>
            )}
            {results.map((p, i) => (
              <li key={p.id}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => pick(p)}
                  className={`flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors ${
                    active === i ? "bg-surface-2" : "hover:bg-surface-2"
                  }`}
                >
                  <span className="truncate text-sm text-ink">
                    {p.firstName} {p.lastName}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] uppercase tracking-wide text-muted">
                    {p.team?.abbreviation ?? "FA"}
                    <span className="text-faint"> · {p.position || "—"}</span>
                  </span>
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M11 11L14.5 14.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
