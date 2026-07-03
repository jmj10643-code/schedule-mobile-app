import fs from "fs";
import os from "os";
import path from "path";
import { TODAY } from "@/lib/constants";
import type { DB, StoredEvent } from "./types";

// Vercel's serverless functions only allow writes under os.tmpdir(); process.cwd() is read-only there.
// NOTE: /tmp is ephemeral per-instance, so on Vercel this data does not persist across cold starts/deploys —
// fine for demoing the UI, but a real deployment should swap this for Supabase Postgres (see PRD v3 8장).
const DB_PATH = process.env.VERCEL ? path.join(os.tmpdir(), "db.json") : path.join(process.cwd(), ".data", "db.json");

function seedDB(): DB {
  const now = new Date().toISOString();
  const mk = (partial: Omit<StoredEvent, "status" | "slotDate" | "slotIndex" | "completedAt" | "completedBy" | "deletedAt" | "createdAt" | "updatedAt">, extra: Partial<StoredEvent> = {}): StoredEvent => ({
    ...partial,
    status: "scheduled",
    slotDate: TODAY,
    slotIndex: null,
    completedAt: null,
    completedBy: null,
    deletedAt: null,
    createdAt: now,
    updatedAt: now,
    ...extra,
  });

  const events: Record<string, StoredEvent> = {
    e1: mk({ id: "e1", title: "정례 조간 보고 준비", type: "recurring", assignee: "김주무관", deadline: "2026-07-03", priority: "medium", urgent: false, memo: "", recurring: true, hasDeps: false, span: 1 }, { slotIndex: 0 }),
    e2: mk({ id: "e2", title: "기획실 조간회의", type: "recurring", assignee: "김주무관", deadline: "2026-07-03", priority: "medium", urgent: false, memo: "", recurring: true, hasDeps: false, span: 1 }, { slotIndex: 1 }),
    e3: mk({ id: "e3", title: "국정감사 자료요청 대응", type: "adhoc", assignee: "김주무관", deadline: "2026-07-04", priority: "high", urgent: true, memo: "국회 요청 자료 취합 현황 확인 및 회신", recurring: false, hasDeps: false, span: 2 }, { slotIndex: 2 }),
    e4: mk({ id: "e4", title: "예산요구서 취합 현황 점검", type: "collection", assignee: "이영희", deadline: "2026-07-07", priority: "medium", urgent: false, memo: "", recurring: false, hasDeps: false, span: 1 }, { slotIndex: 4 }),
    e5: mk({ id: "e5", title: "조직개편 TF 착수보고서 초안 검토", type: "project", assignee: "박민수", deadline: "2026-07-15", priority: "medium", urgent: false, memo: "", recurring: false, hasDeps: true, span: 2 }, { slotIndex: 6 }),
    e6: mk({ id: "e6", title: "부서별 자료취합 리마인드 발송", type: "collection", assignee: "이영희", deadline: "2026-07-05", priority: "medium", urgent: false, memo: "", recurring: false, hasDeps: false, span: 1 }, { slotIndex: 8 }),
    e10: mk({ id: "e10", title: "출장 정산 서류 정리", type: "adhoc", assignee: "김주무관", deadline: "2026-07-10", priority: "low", urgent: false, memo: "", recurring: false, hasDeps: false, span: 1 }, { slotIndex: 9 }),
    e7: mk({ id: "e7", title: "예산 심의자료 정리", type: "adhoc", assignee: "김주무관", deadline: "2026-07-06", priority: "medium", urgent: false, memo: "", recurring: false, hasDeps: false, span: 2 }, { slotIndex: 10 }),
    e8: mk({ id: "e8", title: "조직개편 TF 회의", type: "project", assignee: "박민수", deadline: "2026-07-15", priority: "high", urgent: false, memo: "", recurring: false, hasDeps: false, span: 2 }, { slotIndex: 12 }),
    e9: mk({ id: "e9", title: "월간 정례보고서 작성", type: "recurring", assignee: "김주무관", deadline: "2026-07-03", priority: "medium", urgent: false, memo: "", recurring: true, hasDeps: false, span: 1 }, { slotIndex: 14 }),

    bl2: mk({ id: "bl2", title: "조직도 갱신 현황 확인", type: "adhoc", assignee: "김주무관", deadline: "2026-07-12", priority: "low", urgent: false, memo: "", recurring: false, hasDeps: false, span: 1 }, { status: "backlog", slotDate: null, createdAt: new Date(Date.parse(now) - 2000).toISOString() }),
    bl3: mk({ id: "bl3", title: "회의실 예약 현황 점검", type: "collection", assignee: "이영희", deadline: "2026-07-08", priority: "low", urgent: false, memo: "", recurring: false, hasDeps: false, span: 1 }, { status: "backlog", slotDate: null, createdAt: new Date(Date.parse(now) - 1000).toISOString() }),

    c1: mk({ id: "c1", title: "7월 국고보조금 정산 보고", type: "recurring", assignee: "김주무관", deadline: "2026-07-02", priority: "medium", urgent: false, memo: "", recurring: true, hasDeps: false, span: 1 }, { status: "completed", slotDate: null, completedAt: "2026-07-02T17:40:00", completedBy: "김주무관" }),
    c2: mk({ id: "c2", title: "직원 워크숍 장소 섭외", type: "adhoc", assignee: "이영희", deadline: "2026-07-01", priority: "medium", urgent: false, memo: "", recurring: false, hasDeps: false, span: 1 }, { status: "completed", slotDate: null, completedAt: "2026-07-01T11:20:00", completedBy: "이영희" }),
    c3: mk({ id: "c3", title: "부서 조직도 갱신 취합", type: "collection", assignee: "김주무관", deadline: "2026-07-01", priority: "medium", urgent: false, memo: "", recurring: false, hasDeps: false, span: 1 }, { status: "completed", slotDate: null, completedAt: "2026-07-01T09:15:00", completedBy: "김주무관" }),
    c4: mk({ id: "c4", title: "조직개편 현황보고서 1차 초안", type: "project", assignee: "박민수", deadline: "2026-06-29", priority: "medium", urgent: false, memo: "", recurring: false, hasDeps: false, span: 1 }, { status: "completed", slotDate: null, completedAt: "2026-06-29T16:05:00", completedBy: "박민수" }),
  };

  return { events, auditLogs: [] };
}

let cache: DB | null = null;

function ensureDir() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

export function loadDB(): DB {
  if (cache) return cache;
  ensureDir();
  if (fs.existsSync(DB_PATH)) {
    try {
      cache = JSON.parse(fs.readFileSync(DB_PATH, "utf-8")) as DB;
      return cache;
    } catch {
      // fall through to reseed on parse failure
    }
  }
  cache = seedDB();
  persist();
  return cache;
}

export function persist() {
  if (!cache) return;
  ensureDir();
  fs.writeFileSync(DB_PATH, JSON.stringify(cache, null, 2), "utf-8");
}

export function resetDB(): DB {
  cache = seedDB();
  persist();
  return cache;
}

export function nowISO() {
  return new Date().toISOString();
}
