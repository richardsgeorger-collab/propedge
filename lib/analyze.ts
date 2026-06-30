import Anthropic from "@anthropic-ai/sdk";
import type {
  AnalysisResult,
  Confidence,
  GamePoint,
  PlayerBundle,
  PropMetrics,
  Verdict,
} from "./types";
import { type StatId, statOption, statValue } from "./stats";
import { seasonLabel } from "./season";
import { round1 } from "./format";

const MODEL = "claude-sonnet-4-6";

const VERDICTS: Verdict[] = ["Lean Over", "Lean Under", "Too Close to Call"];
const CONFIDENCES: Confidence[] = ["Low", "Medium", "High"];

export interface PropInput {
  bundle: PlayerBundle;
  statId: StatId;
  line: number;
}

const avg = (xs: number[]): number =>
  xs.length ? round1(xs.reduce((a, b) => a + b, 0) / xs.length) : 0;

export function buildMetrics({ bundle, statId, line }: PropInput): PropMetrics {
  const games: GamePoint[] = bundle.games.map((g) => {
    const value = statValue(statId, g);
    return {
      date: g.date,
      opponent: g.opponent,
      homeAway: g.homeAway,
      min: g.min,
      value,
      over: value > line,
      push: value === line,
    };
  });

  const values = games.map((g) => g.value);
  const hits = games.filter((g) => g.over).length;
  const seasonAvg = bundle.averages ? round1(statValue(statId, bundle.averages)) : avg(values);

  return {
    games,
    seasonAvg,
    last10Avg: avg(values),
    last5Avg: avg(values.slice(0, 5)),
    hits,
    window: games.length,
    hitRate: games.length ? hits / games.length : 0,
  };
}

const SYSTEM_PROMPT = `You are a disciplined NBA prop-betting analyst. You read recent box-score data and give a measured read on a single player prop line.

Weigh, in roughly this order:
1. Recent form vs the line (last 5 and last 10 game hit rate and average margin)
2. How the season average compares to the line
3. Minutes / role stability and any obvious trend (rising or falling usage)
4. Variance — a stat that swings wildly deserves lower confidence than a steady one

Rules:
- Pick exactly one verdict: "Lean Over", "Lean Under", or "Too Close to Call".
- Use "Too Close to Call" honestly when the edge is thin (e.g. roughly a 5/10 or 6/10 hit rate with the average sitting near the line). Do not manufacture an edge.
- Confidence must reflect the strength of the signal, not how much you want a side.
- Reasoning: 2-4 plain sentences, specific to the numbers given. Reference concrete figures.
- keyFactors: 2-4 short fragments (max ~8 words each), each a single data point or read.
- This is for entertainment and informational purposes only. Never tell the user to place a bet.

Respond with ONLY a JSON object, no markdown, no preamble, in exactly this shape:
{"verdict": "...", "confidence": "Low|Medium|High", "reasoning": "...", "keyFactors": ["...", "..."]}`;

function buildUserMessage(input: PropInput, m: PropMetrics): string {
  const opt = statOption(input.statId);
  const p = input.bundle.player;
  const team = p.team ? `${p.team.abbreviation} (${p.team.fullName})` : "Free agent";

  const rows = m.games
    .map((g, i) => {
      const loc = g.homeAway === "home" ? "vs" : "@ ";
      const side = g.push ? "PUSH" : g.over ? "OVER" : "UNDER";
      const idx = String(i + 1).padStart(2, " ");
      return `${idx}. ${g.date}  ${loc}${g.opponent.padEnd(3)}  ${String(g.min).padStart(2)}min  ${String(g.value).padStart(3)} ${opt.short}  ${side}`;
    })
    .join("\n");

  return `PLAYER: ${p.firstName} ${p.lastName} — ${p.position} — ${team}
SEASON: ${seasonLabel(input.bundle.season)}
MARKET: ${opt.label} (${opt.unit})
PROP LINE: ${input.line}

SUMMARY:
- Season average ${opt.short}: ${m.seasonAvg}
- Last 10 average: ${m.last10Avg}
- Last 5 average: ${m.last5Avg}
- Cleared the line in ${m.hits} of the last ${m.window} games (${Math.round(m.hitRate * 100)}%)

GAME LOG (most recent first), value vs line of ${input.line}:
${rows || "(no recent games available)"}

Analyze whether ${p.lastName} is likely to go OVER or UNDER ${input.line} ${opt.unit}.`;
}

function coerceVerdict(value: unknown): Verdict {
  return VERDICTS.includes(value as Verdict) ? (value as Verdict) : "Too Close to Call";
}

function coerceConfidence(value: unknown): Confidence {
  return CONFIDENCES.includes(value as Confidence) ? (value as Confidence) : "Low";
}

function parseResult(text: string): AnalysisResult {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) throw new Error("The analysis response was not valid JSON.");
  const parsed = JSON.parse(match[0]) as Record<string, unknown>;

  const keyFactors = Array.isArray(parsed.keyFactors)
    ? parsed.keyFactors.map((k) => String(k)).filter(Boolean).slice(0, 4)
    : [];

  return {
    verdict: coerceVerdict(parsed.verdict),
    confidence: coerceConfidence(parsed.confidence),
    reasoning:
      typeof parsed.reasoning === "string" && parsed.reasoning.trim()
        ? parsed.reasoning.trim()
        : "No reasoning was returned for this line.",
    keyFactors,
  };
}

export async function analyzeProp(
  input: PropInput,
  metrics: PropMetrics,
): Promise<AnalysisResult> {
  const client = new Anthropic();
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 1500,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: buildUserMessage(input, metrics) }],
  });

  const text = response.content
    .filter((block): block is Anthropic.TextBlock => block.type === "text")
    .map((block) => block.text)
    .join("\n");

  return parseResult(text);
}
