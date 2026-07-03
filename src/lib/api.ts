import type { CompletedItem, EventItem, EventType, Priority, ProjectTemplateKey, StatusFilter, WbsStep } from "./types";

const TOKEN = process.env.NEXT_PUBLIC_API_ACCESS_TOKEN;

function headers(): HeadersInit {
  const h: HeadersInit = { "Content-Type": "application/json" };
  if (TOKEN) (h as Record<string, string>)["Authorization"] = `Bearer ${TOKEN}`;
  return h;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, { ...init, headers: { ...headers(), ...(init?.headers || {}) } });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `요청에 실패했습니다 (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export interface BoardResponse {
  date: string;
  slots: (string | null)[];
  eventsById: Record<string, EventItem>;
  filledCount: number;
  slotCount: number;
  backlog: EventItem[];
}

export interface SearchResultEntry extends EventItem {
  status: "active" | "completed";
  completedDate?: string;
  completedTime?: string;
}

export function fetchBoard() {
  return request<BoardResponse>("/api/board");
}

export function fetchCompleted() {
  return request<{ completed: CompletedItem[] }>("/api/completed").then((r) => r.completed);
}

export function fetchSearch(q: string, status: StatusFilter) {
  const params = new URLSearchParams({ q, status });
  return request<{ results: SearchResultEntry[] }>(`/api/search?${params.toString()}`).then((r) => r.results);
}

export function patchEvent(
  id: string,
  patch: Partial<{ title: string; assignee: string; deadline: string; priority: Priority; memo: string }>
) {
  return request<{ event: EventItem }>(`/api/events/${id}`, { method: "PATCH", body: JSON.stringify(patch) }).then(
    (r) => r.event
  );
}

export function deleteEvent(id: string) {
  return request<{ deletedId: string; filledId: string | null }>(`/api/events/${id}`, { method: "DELETE" });
}

export function restoreEvent(id: string, filledId: string | null) {
  return request<{ event: EventItem }>(`/api/events/${id}/restore`, {
    method: "POST",
    body: JSON.stringify({ filledId }),
  }).then((r) => r.event);
}

export function completeEvent(id: string, by?: string) {
  return request<{ completed: EventItem; filled: EventItem | null }>(`/api/events/${id}/complete`, {
    method: "POST",
    body: JSON.stringify({ by }),
  });
}

export function reopenEvent(id: string) {
  return request<{ event: EventItem; wentToBacklog: boolean }>(`/api/events/${id}/reopen`, { method: "POST" });
}

export function createEvent(input: {
  type: EventType;
  title: string;
  assignee: string;
  deadline: string;
  priority: Priority;
  memo: string;
}) {
  return request<{ event: EventItem; placedToday: boolean }>("/api/events", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function placeNow(id: string) {
  return request<{ event: EventItem; placed: boolean }>(`/api/events/${id}/place-now`, { method: "POST" });
}

export function wbsDraft(template: ProjectTemplateKey, deadline: string) {
  return request<{ steps: WbsStep[] }>("/api/projects/wbs-draft", {
    method: "POST",
    body: JSON.stringify({ template, deadline }),
  }).then((r) => r.steps);
}

export function wbsConfirm(input: { title: string; goal: string; assignee: string; steps: WbsStep[] }) {
  return request<{ placedCount: number; backlogCount: number; total: number }>("/api/projects/wbs-confirm", {
    method: "POST",
    body: JSON.stringify(input),
  });
}
