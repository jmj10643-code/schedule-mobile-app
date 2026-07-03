import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/server/auth";
import { generateWbsDraft } from "@/lib/server/board";
import type { ProjectTemplateKey } from "@/lib/types";

export async function POST(req: NextRequest) {
  const unauthorized = requireAuth(req);
  if (unauthorized) return unauthorized;
  const body = await req.json();
  const template = (body.template || "reorg") as ProjectTemplateKey;
  const deadline = body.deadline as string;
  if (!deadline) return NextResponse.json({ error: "최종기한을 입력해 주세요" }, { status: 400 });
  const steps = generateWbsDraft(template, deadline);
  return NextResponse.json({ steps });
}
