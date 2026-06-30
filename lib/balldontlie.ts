import type {
  GameLog,
  PlayerBundle,
  PlayerLite,
  SeasonAverages,
} from "./types";
import { currentSeason } from "./season";
import { round1 } from "./format";

// balldontlie moved to a keyed API at this host. The legacy no-key
// www.balldontlie.io/api/v1 endpoint is deprecated.
const BASE = "https://api.balldontlie.io/v1";

export class BdlError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "BdlError";
    this.status = status;
  }
}

// ---- raw API shapes ---------------------------------------------------------

interface RawTeam {
  id: number;
  abbreviation: string;
  full_name: string;
  conference: string;
  division: string;
}

interface RawPlayer {
  id: number;
  first_name: string;
  last_name: string;
  position: string;
  height: string | null;
  weight: string | null;
  jersey_number: string | null;
  team: RawTeam | null;
}

interface RawStat {
  id: number;
  min: string | null;
  pts: number;
  reb: number;
  ast: number;
  stl: number;
  blk: number;
  fg3m: number;
  team: { id: number } | null;
  game: {
    id: number;
    date: string;
    season: number;
    home_team_id: number;
    home_team_score: number;
    visitor_team_id: number;
    visitor_team_score: number;
  };
}

interface RawAvg {
  pts: number;
  reb: number;
  ast: number;
  stl: number;
  blk: number;
  fg3m: number;
  min: string | number;
  games_played: number;
  fg_pct: number;
  fg3_pct: number;
  ft_pct: number;
}

type QueryValue = string | number;
type Query = Record<string, QueryValue | QueryValue[]>;

// ---- low-level fetch --------------------------------------------------------

function authHeaders(): HeadersInit {
  const key = process.env.BALLDONTLIE_API_KEY;
  const headers: Record<string, string> = { Accept: "application/json" };
  if (key) headers["Authorization"] = key;
  return headers;
}

async function bdlFetch<T>(path: string, query: Query = {}): Promise<T> {
  const url = new URL(BASE + path);
  for (const [key, value] of Object.entries(query)) {
    if (Array.isArray(value)) {
      value.forEach((v) => url.searchParams.append(key, String(v)));
    } else {
      url.searchParams.set(key, String(value));
    }
  }

  let res: Response;
  try {
    res = await fetch(url.toString(), { headers: authHeaders(), cache: "no-store" });
  } catch {
    throw new BdlError("Could not reach balldontlie. Check your connection.", 502);
  }

  if (!res.ok) {
    if (res.status === 401) {
      throw new BdlError(
        "balldontlie rejected the request. Set a valid BALLDONTLIE_API_KEY in .env.local.",
        401,
      );
    }
    if (res.status === 429) {
      throw new BdlError("balldontlie rate limit reached. Wait a moment and retry.", 429);
    }
    let detail = "";
    try {
      detail = ((await res.json()) as { error?: string })?.error ?? "";
    } catch {
      // ignore — fall back to a generic message
    }
    throw new BdlError(detail || `balldontlie request failed (${res.status}).`, res.status);
  }

  return (await res.json()) as T;
}

// ---- mappers ----------------------------------------------------------------

function mapPlayer(p: RawPlayer): PlayerLite {
  return {
    id: p.id,
    firstName: p.first_name,
    lastName: p.last_name,
    position: p.position || "—",
    height: p.height || null,
    weight: p.weight || null,
    jerseyNumber: p.jersey_number || null,
    team: p.team
      ? {
          id: p.team.id,
          abbreviation: p.team.abbreviation,
          fullName: p.team.full_name,
          conference: p.team.conference,
          division: p.team.division,
        }
      : null,
  };
}

function parseMin(min: string | number | null): number {
  if (min == null) return 0;
  const raw = String(min).split(":")[0];
  const n = parseInt(raw, 10);
  return Number.isFinite(n) ? n : 0;
}

function mapGame(s: RawStat, teamAbbr: Map<number, string>, playerTeamId: number): GameLog {
  const g = s.game;
  const teamId = s.team?.id ?? playerTeamId;
  const isHome = g.home_team_id === teamId;
  const oppId = isHome ? g.visitor_team_id : g.home_team_id;
  const teamScore = isHome ? g.home_team_score : g.visitor_team_score;
  const oppScore = isHome ? g.visitor_team_score : g.home_team_score;
  return {
    gameId: g.id,
    date: g.date.slice(0, 10),
    min: parseMin(s.min),
    pts: s.pts ?? 0,
    reb: s.reb ?? 0,
    ast: s.ast ?? 0,
    stl: s.stl ?? 0,
    blk: s.blk ?? 0,
    fg3m: s.fg3m ?? 0,
    opponent: teamAbbr.get(oppId) ?? "—",
    homeAway: isHome ? "home" : "away",
    result: teamScore >= oppScore ? "W" : "L",
    teamScore,
    oppScore,
  };
}

// ---- module-level cache -----------------------------------------------------

let teamsCache: Map<number, string> | null = null;

async function teamsMap(): Promise<Map<number, string>> {
  if (teamsCache) return teamsCache;
  const data = await bdlFetch<{ data: RawTeam[] }>("/teams");
  const map = new Map<number, string>();
  for (const t of data.data) map.set(t.id, t.abbreviation);
  teamsCache = map;
  return map;
}

// ---- public API -------------------------------------------------------------

export async function searchPlayers(query: string): Promise<PlayerLite[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];
  const data = await bdlFetch<{ data: RawPlayer[] }>("/players", {
    search: trimmed,
    per_page: 12,
  });
  return data.data.map(mapPlayer);
}

async function fetchSeasonStats(playerId: number, season: number): Promise<RawStat[]> {
  const all: RawStat[] = [];
  let cursor: number | null = null;
  // A single season tops out around 110 games (regular + playoffs); 2 pages of
  // 100 is plenty to reconstruct the full log and sort it ourselves.
  for (let page = 0; page < 2; page += 1) {
    const query: Query = { "player_ids[]": playerId, "seasons[]": season, per_page: 100 };
    if (cursor != null) query.cursor = cursor;
    const data = await bdlFetch<{
      data: RawStat[];
      meta?: { next_cursor?: number | null };
    }>("/stats", query);
    all.push(...data.data);
    const next = data.meta?.next_cursor;
    if (next == null) break;
    cursor = next;
  }
  return all;
}

function playedOnly(stats: RawStat[]): RawStat[] {
  return stats.filter((s) => {
    const completed = s.game.home_team_score > 0 && s.game.visitor_team_score > 0;
    return parseMin(s.min) > 0 && completed;
  });
}

async function fetchSeasonAverages(
  playerId: number,
  season: number,
): Promise<SeasonAverages | null> {
  try {
    const data = await bdlFetch<{ data: RawAvg[] }>("/season_averages", {
      season,
      "player_ids[]": playerId,
    });
    const a = data.data?.[0];
    if (!a) return null;
    return {
      pts: a.pts ?? 0,
      reb: a.reb ?? 0,
      ast: a.ast ?? 0,
      stl: a.stl ?? 0,
      blk: a.blk ?? 0,
      fg3m: a.fg3m ?? 0,
      min: parseMin(a.min),
      gamesPlayed: a.games_played ?? 0,
      fgPct: a.fg_pct ?? 0,
      fg3Pct: a.fg3_pct ?? 0,
      ftPct: a.ft_pct ?? 0,
    };
  } catch {
    // Some plan tiers gate /season_averages — the caller derives from logs.
    return null;
  }
}

function averagesFromGames(games: GameLog[]): SeasonAverages | null {
  if (games.length === 0) return null;
  const n = games.length;
  const sum = (sel: (g: GameLog) => number) => games.reduce((acc, g) => acc + sel(g), 0);
  return {
    pts: round1(sum((g) => g.pts) / n),
    reb: round1(sum((g) => g.reb) / n),
    ast: round1(sum((g) => g.ast) / n),
    stl: round1(sum((g) => g.stl) / n),
    blk: round1(sum((g) => g.blk) / n),
    fg3m: round1(sum((g) => g.fg3m) / n),
    min: Math.round(sum((g) => g.min) / n),
    gamesPlayed: n,
    fgPct: 0,
    fg3Pct: 0,
    ftPct: 0,
  };
}

export async function getPlayerBundle(playerId: number): Promise<PlayerBundle> {
  const [teamAbbr, playerRes] = await Promise.all([
    teamsMap(),
    bdlFetch<{ data: RawPlayer }>(`/players/${playerId}`),
  ]);
  const player = mapPlayer(playerRes.data);
  const playerTeamId = player.team?.id ?? 0;

  // Use the most recent season with completed games; fall back one year for
  // players who haven't suited up yet this season.
  let season = currentSeason();
  let raw = playedOnly(await fetchSeasonStats(playerId, season));
  if (raw.length === 0) {
    season -= 1;
    raw = playedOnly(await fetchSeasonStats(playerId, season));
  }

  const allGames = raw
    .map((s) => mapGame(s, teamAbbr, playerTeamId))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

  let averages = await fetchSeasonAverages(playerId, season);
  if (!averages) averages = averagesFromGames(allGames);

  return {
    player,
    season,
    averages,
    games: allGames.slice(0, 10),
  };
}
