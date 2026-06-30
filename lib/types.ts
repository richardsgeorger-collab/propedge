// Shared types used across API routes and UI components.

export interface PlayerLite {
  id: number;
  firstName: string;
  lastName: string;
  position: string;
  height: string | null;
  weight: string | null;
  jerseyNumber: string | null;
  team: {
    id: number;
    abbreviation: string;
    fullName: string;
    conference: string;
    division: string;
  } | null;
}

/** The numeric box-score fields every stat option derives from. */
export interface StatLine {
  pts: number;
  reb: number;
  ast: number;
  stl: number;
  blk: number;
  fg3m: number;
}

export interface SeasonAverages extends StatLine {
  min: number;
  gamesPlayed: number;
  fgPct: number;
  fg3Pct: number;
  ftPct: number;
}

export interface GameLog extends StatLine {
  gameId: number;
  date: string; // ISO date (YYYY-MM-DD)
  min: number;
  opponent: string; // team abbreviation
  homeAway: "home" | "away";
  result: "W" | "L";
  teamScore: number;
  oppScore: number;
}

export interface PlayerBundle {
  player: PlayerLite;
  season: number; // starting year of the season represented (e.g. 2025 -> 2025-26)
  averages: SeasonAverages | null;
  games: GameLog[]; // most-recent first, capped at 10
}

export interface GamePoint {
  date: string;
  opponent: string;
  homeAway: "home" | "away";
  min: number;
  value: number; // the market value for the selected stat
  over: boolean; // strictly above the line
  push: boolean; // exactly on the line
}

export interface PropMetrics {
  games: GamePoint[]; // most-recent first
  seasonAvg: number;
  last10Avg: number;
  last5Avg: number;
  hits: number; // games over the line in the window
  window: number;
  hitRate: number; // 0..1
}

export type Verdict = "Lean Over" | "Lean Under" | "Too Close to Call";
export type Confidence = "Low" | "Medium" | "High";

export interface AnalysisResult {
  verdict: Verdict;
  confidence: Confidence;
  reasoning: string;
  keyFactors: string[];
}
