import type { EventType, Priority } from "@/lib/types";

export type EventStatus = "scheduled" | "backlog" | "completed" | "deleted";

export interface StoredEvent {
  id: string;
  title: string;
  type: EventType;
  assignee: string;
  deadline: string;
  priority: Priority;
  urgent: boolean;
  memo: string;
  recurring: boolean;
  hasDeps: boolean;
  span: number;
  status: EventStatus;
  slotDate: string | null;
  slotIndex: number | null;
  completedAt: string | null; // ISO
  completedBy: string | null;
  deletedAt: string | null; // ISO
  createdAt: string; // ISO, used for backlog ordering / search sort
  updatedAt: string; // ISO
}

export interface AuditLogEntry {
  id: string;
  entityId: string;
  changeType: "create" | "update" | "delete" | "restore" | "complete" | "reopen";
  before: unknown;
  after: unknown;
  changedAt: string;
}

export interface DB {
  events: Record<string, StoredEvent>;
  auditLogs: AuditLogEntry[];
}
