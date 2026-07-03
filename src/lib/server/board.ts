import { PROJECT_TEMPLATES, TODAY } from "@/lib/constants";
import { addDays, computeStepDates, diffDays, fmtDate, fmtTime } from "@/lib/format";
import type { EventType, Priority, ProjectTemplateKey, WbsStep } from "@/lib/types";
import { loadDB, nowISO, persist } from "./store";
import type { StoredEvent } from "./types";

const SLOT_COUNT = 16;

function publicEvent(e: StoredEvent) {
  const { status: _status, slotDate: _slotDate, slotIndex: _slotIndex, createdAt: _createdAt, updatedAt: _updatedAt, ...rest } = e;
  void _status;
  void _slotDate;
  void _slotIndex;
  void _createdAt;
  void _updatedAt;
  return rest;
}

export function getBoard() {
  const db = loadDB();
  const scheduled = Object.values(db.events).filter((e) => e.status === "scheduled" && e.slotDate === TODAY);
  const slots: (string | null)[] = new Array(SLOT_COUNT).fill(null);
  for (const e of scheduled) {
    if (e.slotIndex === null) continue;
    for (let i = e.slotIndex; i < Math.min(e.slotIndex + e.span, SLOT_COUNT); i++) {
      slots[i] = e.id;
    }
  }
  const eventsById: Record<string, ReturnType<typeof publicEvent>> = {};
  scheduled.forEach((e) => {
    eventsById[e.id] = publicEvent(e);
  });
  const filledCount = slots.filter(Boolean).length;
  const backlog = Object.values(db.events)
    .filter((e) => e.status === "backlog")
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map(publicEvent);
  return { date: TODAY, slots, eventsById, filledCount, slotCount: SLOT_COUNT, backlog };
}

export function getCompleted() {
  const db = loadDB();
  return Object.values(db.events)
    .filter((e) => e.status === "completed")
    .sort((a, b) => (b.completedAt || "").localeCompare(a.completedAt || ""))
    .map((e) => {
      const d = new Date(e.completedAt as string);
      return {
        id: e.id,
        title: e.title,
        type: e.type,
        assignee: e.assignee,
        memo: e.memo,
        completedDate: fmtDate(d),
        completedTime: fmtTime(d),
      };
    });
}

function findFreeSlotIndex(occupied: Set<number>): number {
  for (let i = 0; i < SLOT_COUNT; i++) {
    if (!occupied.has(i)) return i;
  }
  return -1;
}

function occupiedSlotIndexes(db: ReturnType<typeof loadDB>): Set<number> {
  const set = new Set<number>();
  Object.values(db.events).forEach((e) => {
    if (e.status === "scheduled" && e.slotDate === TODAY && e.slotIndex !== null) {
      for (let i = e.slotIndex; i < Math.min(e.slotIndex + e.span, SLOT_COUNT); i++) set.add(i);
    }
  });
  return set;
}

function popNextBacklog(db: ReturnType<typeof loadDB>): StoredEvent | null {
  const backlog = Object.values(db.events)
    .filter((e) => e.status === "backlog")
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  return backlog[0] || null;
}

/** Fill a freed slot with the earliest backlog item (PRD v3 "채움 우선 원칙" — pull work forward even if its deadline is far away). */
function backfillSlot(db: ReturnType<typeof loadDB>, slotIndex: number): StoredEvent | null {
  const next = popNextBacklog(db);
  if (!next) return null;
  next.status = "scheduled";
  next.slotDate = TODAY;
  next.slotIndex = slotIndex;
  next.span = 1;
  next.updatedAt = nowISO();
  return next;
}

export function updateEvent(id: string, patch: Partial<Pick<StoredEvent, "title" | "assignee" | "deadline" | "priority" | "memo">>) {
  const db = loadDB();
  const ev = db.events[id];
  if (!ev || ev.status === "deleted") return null;
  const before = { ...ev };
  Object.assign(ev, patch, { updatedAt: nowISO() });
  db.auditLogs.push({ id: "log" + Date.now(), entityId: id, changeType: "update", before, after: { ...ev }, changedAt: nowISO() });
  persist();
  return publicEvent(ev);
}

export function completeEvent(id: string, by: string) {
  const db = loadDB();
  const ev = db.events[id];
  if (!ev || ev.status !== "scheduled") return null;
  const before = { ...ev };
  const slotIndex = ev.slotIndex;
  ev.status = "completed";
  ev.completedAt = nowISO();
  ev.completedBy = by;
  ev.updatedAt = nowISO();

  let filled: StoredEvent | null = null;
  if (slotIndex !== null) filled = backfillSlot(db, slotIndex);

  db.auditLogs.push({ id: "log" + Date.now(), entityId: id, changeType: "complete", before, after: { ...ev }, changedAt: nowISO() });
  persist();
  return { completed: publicEvent(ev), filled: filled ? publicEvent(filled) : null };
}

export function deleteEvent(id: string) {
  const db = loadDB();
  const ev = db.events[id];
  if (!ev || ev.status === "deleted") return null;
  const before = { ...ev };
  const slotIndex = ev.slotIndex;
  ev.status = "deleted";
  ev.deletedAt = nowISO();
  ev.updatedAt = nowISO();

  let filled: StoredEvent | null = null;
  if (slotIndex !== null) filled = backfillSlot(db, slotIndex);

  db.auditLogs.push({ id: "log" + Date.now(), entityId: id, changeType: "delete", before, after: { ...ev }, changedAt: nowISO() });
  persist();
  return { deletedId: id, filledId: filled ? filled.id : null };
}

export function restoreEvent(id: string, filledId: string | null) {
  const db = loadDB();
  const ev = db.events[id];
  if (!ev || ev.status !== "deleted") return null;
  const before = { ...ev };
  ev.status = "scheduled";
  ev.deletedAt = null;
  ev.updatedAt = nowISO();

  if (filledId && db.events[filledId]) {
    const filler = db.events[filledId];
    filler.status = "backlog";
    filler.slotDate = null;
    filler.slotIndex = null;
    filler.updatedAt = nowISO();
  }

  db.auditLogs.push({ id: "log" + Date.now(), entityId: id, changeType: "restore", before, after: { ...ev }, changedAt: nowISO() });
  persist();
  return publicEvent(ev);
}

export function reopenEvent(id: string) {
  const db = loadDB();
  const ev = db.events[id];
  if (!ev || ev.status !== "completed") return null;
  const before = { ...ev };
  const occupied = occupiedSlotIndexes(db);
  const freeIdx = findFreeSlotIndex(occupied);

  ev.completedAt = null;
  ev.completedBy = null;
  ev.updatedAt = nowISO();

  let wentToBacklog = false;
  if (freeIdx >= 0) {
    ev.status = "scheduled";
    ev.slotDate = TODAY;
    ev.slotIndex = freeIdx;
    ev.span = 1;
  } else {
    ev.status = "backlog";
    ev.slotDate = null;
    ev.slotIndex = null;
    wentToBacklog = true;
  }

  db.auditLogs.push({ id: "log" + Date.now(), entityId: id, changeType: "reopen", before, after: { ...ev }, changedAt: nowISO() });
  persist();
  return { event: publicEvent(ev), wentToBacklog };
}

export type SearchStatusFilter = "all" | "active" | "completed";

export function searchEvents(q: string, statusFilter: SearchStatusFilter) {
  const db = loadDB();
  const query = q.trim().toLowerCase();
  const results: Array<ReturnType<typeof publicEvent> & { status: "active" | "completed"; completedDate?: string; completedTime?: string }> = [];

  if (statusFilter !== "completed") {
    Object.values(db.events)
      .filter((e) => e.status === "scheduled" && e.slotDate === TODAY)
      .forEach((e) => {
        results.push({ ...publicEvent(e), status: "active" });
      });
  }
  if (statusFilter !== "active") {
    Object.values(db.events)
      .filter((e) => e.status === "completed")
      .sort((a, b) => (b.completedAt || "").localeCompare(a.completedAt || ""))
      .forEach((e) => {
        const d = new Date(e.completedAt as string);
        results.push({ ...publicEvent(e), status: "completed", completedDate: fmtDate(d), completedTime: fmtTime(d) });
      });
  }

  if (!query) return results;
  return results.filter(
    (it) =>
      it.title.toLowerCase().includes(query) ||
      it.assignee.toLowerCase().includes(query) ||
      (it.memo || "").toLowerCase().includes(query)
  );
}

export interface CreateEventInput {
  type: EventType;
  title: string;
  assignee: string;
  deadline: string;
  priority: Priority;
  memo: string;
  recurring: boolean;
}

function newId(prefix: string) {
  return prefix + Date.now() + Math.floor(Math.random() * 1000);
}

/** Creates a single event; places it in the first free today-slot, or sends it to the backlog if the day is full. */
export function createEvent(input: CreateEventInput) {
  const db = loadDB();
  const now = nowISO();
  const id = newId("u");
  const urgent = input.type === "adhoc" && diffDays(input.deadline) <= 3;
  const occupied = occupiedSlotIndexes(db);
  const freeIdx = findFreeSlotIndex(occupied);

  const event: StoredEvent = {
    id,
    title: input.title,
    type: input.type,
    assignee: input.assignee || "김주무관",
    deadline: input.deadline,
    priority: input.priority,
    urgent,
    memo: input.memo,
    recurring: input.recurring,
    hasDeps: false,
    span: 1,
    status: freeIdx >= 0 ? "scheduled" : "backlog",
    slotDate: freeIdx >= 0 ? TODAY : null,
    slotIndex: freeIdx >= 0 ? freeIdx : null,
    completedAt: null,
    completedBy: null,
    deletedAt: null,
    createdAt: now,
    updatedAt: now,
  };
  db.events[id] = event;
  db.auditLogs.push({ id: "log" + Date.now(), entityId: id, changeType: "create", before: null, after: { ...event }, changedAt: now });
  persist();
  return { event: publicEvent(event), placedToday: freeIdx >= 0 };
}

/** Pulls a backlog item into today's board immediately ("지금 배치하기"). */
export function placeNow(id: string) {
  const db = loadDB();
  const ev = db.events[id];
  if (!ev || ev.status !== "backlog") return null;
  const occupied = occupiedSlotIndexes(db);
  const freeIdx = findFreeSlotIndex(occupied);
  if (freeIdx < 0) return { event: publicEvent(ev), placed: false };

  const before = { ...ev };
  ev.status = "scheduled";
  ev.slotDate = TODAY;
  ev.slotIndex = freeIdx;
  ev.span = 1;
  ev.updatedAt = nowISO();
  db.auditLogs.push({ id: "log" + Date.now(), entityId: id, changeType: "update", before, after: { ...ev }, changedAt: nowISO() });
  persist();
  return { event: publicEvent(ev), placed: true };
}

/**
 * Deterministic template-based step generator standing in for a real "AI 분해" call.
 * Swap for the Claude API per PRD v3 8장 when ready — see design handoff README.
 */
export function generateWbsDraft(template: ProjectTemplateKey, finalDeadline: string): WbsStep[] {
  const titles = PROJECT_TEMPLATES[template];
  const start = addDays(TODAY, 2);
  const dates = computeStepDates(start, finalDeadline, titles.length);
  return titles.map((title, i) => ({ title, deadline: dates[i] }));
}

export interface ConfirmWbsInput {
  title: string;
  goal: string;
  assignee: string;
  steps: WbsStep[];
}

/** Registers each reviewed WBS step as its own project-type event, placing into free slots then backlog. */
export function confirmWbsRegister(input: ConfirmWbsInput) {
  const db = loadDB();
  const now = nowISO();
  let placedCount = 0;
  let backlogCount = 0;

  input.steps.forEach((step) => {
    const id = newId("wbs");
    const occupied = occupiedSlotIndexes(db);
    const freeIdx = findFreeSlotIndex(occupied);
    const event: StoredEvent = {
      id,
      title: input.title + " · " + step.title,
      type: "project",
      assignee: input.assignee || "김주무관",
      deadline: step.deadline,
      priority: "medium",
      urgent: false,
      memo: input.goal,
      recurring: false,
      hasDeps: true,
      span: 1,
      status: freeIdx >= 0 ? "scheduled" : "backlog",
      slotDate: freeIdx >= 0 ? TODAY : null,
      slotIndex: freeIdx >= 0 ? freeIdx : null,
      completedAt: null,
      completedBy: null,
      deletedAt: null,
      createdAt: now,
      updatedAt: now,
    };
    db.events[id] = event;
    if (freeIdx >= 0) placedCount++;
    else backlogCount++;
    db.auditLogs.push({ id: "log" + Date.now() + Math.random(), entityId: id, changeType: "create", before: null, after: { ...event }, changedAt: now });
  });

  persist();
  return { placedCount, backlogCount, total: input.steps.length };
}
