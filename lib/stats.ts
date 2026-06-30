import type { StatLine } from "./types";

// The prop markets PropEdge can analyze. Each maps to a value extractor that
// works on both per-game logs and season averages (both are StatLine-shaped).
export type StatId = "pts" | "reb" | "ast" | "fg3m" | "pra" | "stl" | "blk";

export interface StatOption {
  id: StatId;
  label: string; // shown in the selector
  short: string; // column header / chart label
  unit: string; // spoken form for the analysis prompt
}

export const STAT_OPTIONS: StatOption[] = [
  { id: "pts", label: "Points", short: "PTS", unit: "points" },
  { id: "reb", label: "Rebounds", short: "REB", unit: "rebounds" },
  { id: "ast", label: "Assists", short: "AST", unit: "assists" },
  { id: "fg3m", label: "3-Pointers Made", short: "3PM", unit: "made three-pointers" },
  { id: "pra", label: "Pts + Reb + Ast", short: "PRA", unit: "points + rebounds + assists" },
  { id: "stl", label: "Steals", short: "STL", unit: "steals" },
  { id: "blk", label: "Blocks", short: "BLK", unit: "blocks" },
];

export function statValue(id: StatId, line: StatLine): number {
  if (id === "pra") return line.pts + line.reb + line.ast;
  return line[id];
}

export function statOption(id: StatId): StatOption {
  return STAT_OPTIONS.find((s) => s.id === id) ?? STAT_OPTIONS[0];
}

export function isStatId(value: unknown): value is StatId {
  return STAT_OPTIONS.some((s) => s.id === value);
}
