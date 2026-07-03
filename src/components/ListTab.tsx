import type { EventItem, EventType } from "@/lib/types";
import { TYPE_META } from "@/lib/constants";
import { dDayText } from "@/lib/format";
import TypeBadge from "./TypeBadge";

export type ListTypeFilter = "all" | EventType;

const CHIPS: { id: ListTypeFilter; label: string }[] = [
  { id: "all", label: "전체" },
  { id: "recurring", label: TYPE_META.recurring.label },
  { id: "project", label: TYPE_META.project.label },
  { id: "adhoc", label: TYPE_META.adhoc.label },
  { id: "collection", label: TYPE_META.collection.label },
];

interface ListEntry extends EventItem {
  location: "today" | "backlog";
}

export default function ListTab({
  todayEvents,
  backlog,
  typeFilter,
  onTypeFilterChange,
  onTapToday,
  onTapBacklog,
}: {
  todayEvents: EventItem[];
  backlog: EventItem[];
  typeFilter: ListTypeFilter;
  onTypeFilterChange: (f: ListTypeFilter) => void;
  onTapToday: (eventId: string) => void;
  onTapBacklog: (eventId: string) => void;
}) {
  let combined: ListEntry[] = [
    ...todayEvents.map((e) => ({ ...e, location: "today" as const })),
    ...backlog.map((e) => ({ ...e, location: "backlog" as const })),
  ];
  if (typeFilter !== "all") combined = combined.filter((it) => it.type === typeFilter);
  combined = [...combined].sort((a, b) => (a.deadline || "").localeCompare(b.deadline || ""));

  return (
    <>
      <div style={{ display: "flex", gap: 8, padding: "0 20px 12px", flexWrap: "wrap" }}>
        {CHIPS.map((chip) => {
          const active = typeFilter === chip.id;
          return (
            <div
              key={chip.id}
              onClick={() => onTypeFilterChange(chip.id)}
              style={{
                padding: "7px 14px",
                borderRadius: 20,
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
                background: active ? "#2563EB" : "#E4E4E9",
                color: active ? "#fff" : "#3C3C43",
              }}
            >
              {chip.label}
            </div>
          );
        })}
      </div>

      {combined.length === 0 && (
        <div style={{ padding: "60px 32px", textAlign: "center", color: "#B0B0B5", fontSize: 13.5 }}>
          해당 유형의 진행 중인 일정이 없습니다
        </div>
      )}

      {combined.map((it) => {
        const isToday = it.location === "today";
        return (
          <div
            key={"li-" + it.id}
            onClick={() => (isToday ? onTapToday(it.id) : onTapBacklog(it.id))}
            style={{
              margin: "0 16px 10px",
              background: "#fff",
              borderRadius: 16,
              padding: "14px 16px",
              boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
              cursor: "pointer",
            }}
          >
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8 }}>
              <TypeBadge type={it.type} />
              <span
                style={{
                  fontSize: 11,
                  padding: "2px 9px",
                  borderRadius: 20,
                  fontWeight: 800,
                  color: isToday ? "#2563EB" : "#8A8A8E",
                  background: isToday ? "#EAF1FF" : "#F0F0F2",
                }}
              >
                {isToday ? "오늘 배치됨" : "대기열"}
              </span>
            </div>
            <div style={{ fontSize: 15.5, fontWeight: 700, color: "#1C1C1E", marginTop: 7, lineHeight: 1.3 }}>
              {it.title}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 7, marginTop: 6, flexWrap: "wrap" }}>
              <span style={{ fontSize: 12, color: "#8A8A8E" }}>{it.assignee}</span>
              <span style={{ fontSize: 12, color: "#C7C7CC" }}>·</span>
              <span style={{ fontSize: 12, color: "#8A8A8E", fontWeight: 600 }}>{dDayText(it.deadline)}</span>
              {it.urgent && (
                <span
                  style={{
                    fontSize: 10.5,
                    color: "#fff",
                    background: "#DC2626",
                    padding: "2px 7px",
                    borderRadius: 20,
                    fontWeight: 800,
                  }}
                >
                  긴급
                </span>
              )}
            </div>
          </div>
        );
      })}
    </>
  );
}
