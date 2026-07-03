import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/server/auth";
import { restoreEvent } from "@/lib/server/board";

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const unauthorized = requireAuth(req);
  if (unauthorized) return unauthorized;
  const { id } = await ctx.params;
  const body = await req.json().catch(() => ({}));
  const filledId = typeof body.filledId === "string" ? body.filledId : null;
  const restored = restoreEvent(id, filledId);
  if (!restored) return NextResponse.json({ error: "not found or not deleted" }, { status: 404 });
  return NextResponse.json({ event: restored });
}
