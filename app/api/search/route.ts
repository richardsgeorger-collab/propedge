import { NextRequest, NextResponse } from "next/server";
import { BdlError, searchPlayers } from "@/lib/balldontlie";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") ?? "";
  if (q.trim().length < 2) {
    return NextResponse.json({ players: [] });
  }

  try {
    const players = await searchPlayers(q);
    return NextResponse.json({ players });
  } catch (err) {
    const status = err instanceof BdlError ? err.status : 500;
    const message = err instanceof Error ? err.message : "Player search failed.";
    return NextResponse.json({ error: message }, { status });
  }
}
