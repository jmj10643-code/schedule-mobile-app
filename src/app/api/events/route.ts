import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/server/auth";
import { createEvent, type CreateEventInput } from "@/lib/server/board";

export async function POST(req: NextRequest) {
  const unauthorized = requireAuth(req);
  if (unauthorized) return unauthorized;
  const body = (await req.json()) as Partial<CreateEventInput>;
  if (!body.title || !body.title.trim()) {
    return NextResponse.json({ error: "제목을 입력해 주세요" }, { status: 400 });
  }
  const result = createEvent({
    type: body.type || "adhoc",
    title: body.title.trim(),
    assignee: (body.assignee || "").trim(),
    deadline: body.deadline || "",
    priority: body.priority || "medium",
    memo: body.memo || "",
    recurring: body.type === "recurring",
  });
  return NextResponse.json(result);
}
