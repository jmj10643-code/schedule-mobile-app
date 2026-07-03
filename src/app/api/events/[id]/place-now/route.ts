import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/server/auth";
import { placeNow } from "@/lib/server/board";

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const unauthorized = requireAuth(req);
  if (unauthorized) return unauthorized;
  const { id } = await ctx.params;
  const result = placeNow(id);
  if (!result) return NextResponse.json({ error: "not found or not in backlog" }, { status: 404 });
  return NextResponse.json(result);
}
