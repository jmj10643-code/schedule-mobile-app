import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/server/auth";
import { searchEvents, type SearchStatusFilter } from "@/lib/server/board";

export async function GET(req: NextRequest) {
  const unauthorized = requireAuth(req);
  if (unauthorized) return unauthorized;
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  const status = (searchParams.get("status") || "all") as SearchStatusFilter;
  return NextResponse.json({ results: searchEvents(q, status) });
}
