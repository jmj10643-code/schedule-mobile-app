import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/server/auth";
import { completeEvent } from "@/lib/server/board";

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const unauthorized = requireAuth(req);
  if (unauthorized) return unauthorized;
  const { id } = await ctx.params;
  const body = await req.json().catch(() => ({}));
  const by = typeof body.by === "string" && body.by ? body.by : "김주무관";
  const result = completeEvent(id, by);
  if (!result) return NextResponse.json({ error: "not found or not schedulable" }, { status: 404 });
  return NextResponse.json(result);
}
