export type EventType = "recurring" | "project" | "adhoc" | "collection";
export type Priority = "low" | "medium" | "high";
export type ScopeChoice = "this" | "following";
export type StatusFilter = "all" | "active" | "completed";
export type RecurrenceChoice = "monthly" | "quarterly" | "custom";
export type ProjectTemplateKey = "reorg" | "policy" | "facility" | "event";

export interface EventItem {
  id: string;
  title: string;
  type: EventType;
  assignee: string;
  deadline: string; // YYYY-MM-DD
  priority: Priority;
  urgent: boolean;
  memo: string;
  recurring: boolean;
  hasDeps: boolean;
  span: number; // number of consecutive 30-min slots this event occupies
}

export interface BacklogItem {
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
}

export interface CompletedItem {
  id: string;
  title: string;
  type: EventType;
  assignee: string;
  memo: string;
  completedDate: string; // formatted label, e.g. "07월 03일 (금)"
  completedTime: string; // HH:MM
}

export type SheetSource = "home" | "completed" | "backlog";

export interface SheetState {
  source: SheetSource;
  eventId: string;
  title: string;
  assignee: string;
  deadline: string;
  priority: Priority;
  memo: string;
  recurring: boolean;
  scope: ScopeChoice;
}

export interface WbsStep {
  title: string;
  deadline: string;
}

export interface AddSheetState {
  type: EventType;
  title: string;
  assignee: string;
  deadline: string;
  priority: Priority;
  memo: string;
  recurrence: RecurrenceChoice;
  goal: string;
  projectTemplate: ProjectTemplateKey;
  wbsSteps: WbsStep[] | null;
  aiLoading: boolean;
}

export interface ConfirmDeleteState {
  eventId: string;
  title: string;
  hasDeps: boolean;
}

export interface ConfirmReopenState {
  eventId: string;
  title: string;
}

export interface ToastState {
  message: string;
  undo?: (() => void) | null;
}

export type TabKey = "home" | "list" | "completed" | "search";

export type SwipeDir = "none" | "left" | "right";
