import { NextRequest, NextResponse } from "next/server";
import { analyzeProp, buildMetrics, type PropInput } from "@/lib/analyze";
import { isStatId } from "@/lib/stats";
import type { PlayerBundle } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface AnalyzeBody {
  bundle?: PlayerBundle;
  statId?: unknown;
  line?: unknown;
}

function looksLikeBundle(b: unknown): b is PlayerBundle {
  return (
    !!b &&
    typeof b === "object" &&
    "player" in b &&
    "games" in b &&
    Array.isArray((b as PlayerBundle).games)
  );
}

export async function POST(req: NextRequest) {
  let body: AnalyzeBody;
  try {
    body = (await req.json()) as AnalyzeBody;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (!looksLikeBundle(body.bundle)) {
    return NextResponse.json({ error: "Missing or malformed player data." }, { status: 400 });
  }
  if (!isStatId(body.statId)) {
    return NextResponse.json({ error: "Unsupported stat market." }, { status: 400 });
  }

  const line = Number(body.line);
  if (!Number.isFinite(line) || line < 0) {
    return NextResponse.json({ error: "Enter a valid prop line." }, { status: 400 });
  }

  if (body.bundle.games.length === 0) {
    return NextResponse.json(
      { error: "No recent games are available for this player to analyze." },
      { status: 422 },
    );
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json(
      { error: "ANTHROPIC_API_KEY is not set. Add it to .env.local and restart the server." },
      { status: 500 },
    );
  }

  const input: PropInput = { bundle: body.bundle, statId: body.statId, line };
  const metrics = buildMetrics(input);

  try {
    const result = await analyzeProp(input, metrics);
    return NextResponse.json({ result, metrics });
  } catch (err) {
    const status = typeof (err as { status?: number })?.status === "number"
      ? (err as { status: number }).status
      : 502;
    const message =
      status === 401
        ? "Anthropic rejected the API key. Check ANTHROPIC_API_KEY in .env.local."
        : err instanceof Error
          ? err.message
          : "The analysis request failed.";
    return NextResponse.json({ error: message }, { status: status === 401 ? 500 : 502 });
  }
}
