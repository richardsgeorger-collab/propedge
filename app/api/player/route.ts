import { NextRequest, NextResponse } from "next/server";
import { BdlError, getPlayerBundle } from "@/lib/balldontlie";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const id = Number(req.nextUrl.searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "A valid player id is required." }, { status: 400 });
  }

  try {
    const bundle = await getPlayerBundle(id);
    return NextResponse.json({ bundle });
  } catch (err) {
    const status = err instanceof BdlError ? err.status : 500;
    const message = err instanceof Error ? err.message : "Could not load player stats.";
    return NextResponse.json({ error: message }, { status });
  }
}
