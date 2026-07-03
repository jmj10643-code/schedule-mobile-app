import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/server/auth";
import { confirmWbsRegister, type ConfirmWbsInput } from "@/lib/server/board";

export async function POST(req: NextRequest) {
  const unauthorized = requireAuth(req);
  if (unauthorized) return unauthorized;
  const body = (await req.json()) as Partial<ConfirmWbsInput>;
  if (!body.title || !body.steps || body.steps.length === 0) {
    return NextResponse.json({ error: "프로젝트명과 단계를 확인해 주세요" }, { status: 400 });
  }
  const result = confirmWbsRegister({
    title: body.title,
    goal: body.goal || "",
    assignee: (body.assignee || "").trim(),
    steps: body.steps,
  });
  return NextResponse.json(result);
}
