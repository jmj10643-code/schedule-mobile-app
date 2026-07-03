import type { StatusFilter } from "@/lib/types";
import { dDayText } from "@/lib/format";
import TypeBadge from "./TypeBadge";
import type { SearchResultEntry } from "@/lib/api";

const CHIPS: { id: StatusFilter; label: string }[] = [
  { id: "all", label: "전체" },
  { id: "active", label: "진행중" },
  { id: "completed", label: "완료" },
];

export default function SearchTab({
  searchDebounced,
  statusFilter,
  onStatusFilterChange,
  recentSearches,
  onRecentSearchTap,
  results,
  onResultTap,
}: {
  searchDebounced: string;
  statusFilter: StatusFilter;
  onStatusFilterChange: (f: StatusFilter) => void;
  recentSearches: string[];
  onRecentSearchTap: (q: string) => void;
  results: SearchResultEntry[];
  onResultTap: (res: SearchResultEntry) => void;
}) {
  const hasQuery = searchDebounced.trim().length > 0;

  if (!hasQuery) {
    return (
      <>
        <div style={{ padding: "52px 32px 20px", textAlign: "center", color: "#B0B0B5", fontSize: 13.5, lineHeight: 1.6 }}>
          검색어를 입력하면 전체 일정(완료 포함)에서 찾아드립니다
        </div>
        {recentSearches.length > 0 && (
          <>
            <div style={{ padding: "0 20px", fontSize: 12.5, fontWeight: 700, color: "#8A8A8E", marginBottom: 8 }}>
              최근 검색어
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, padding: "0 20px" }}>
              {recentSearches.map((q) => (
                <div
                  key={q}
                  onClick={() => onRecentSearchTap(q)}
                  style={{
                    background: "#E4E4E9",
                    color: "#3C3C43",
                    fontSize: 13,
                    fontWeight: 600,
                    padding: "7px 14px",
                    borderRadius: 20,
                    cursor: "pointer",
                  }}
                >
                  {q}
                </div>
              ))}
            </div>
          </>
        )}
      </>
    );
  }

  return (
    <>
      <div style={{ display: "flex", gap: 8, padding: "0 20px 12px" }}>
        {CHIPS.map((chip) => {
          const active = statusFilter === chip.id;
          return (
            <div
              key={chip.id}
              onClick={() => onStatusFilterChange(chip.id)}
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

      {results.length === 0 && (
        <div style={{ padding: "60px 32px", textAlign: "center", color: "#B0B0B5", fontSize: 13.5 }}>
          일치하는 일정이 없습니다. 필터를 조정해 보세요
        </div>
      )}

      {results.map((res) => {
        const statusText =
          res.status === "active" ? `진행중 · ${dDayText(res.deadline || "")}` : `완료 · ${res.completedDate}`;
        const statusStyle =
          res.status === "active"
            ? { color: "#2563EB", background: "#EAF1FF" }
            : { color: "#059669", background: "#E7F8F0" };
        return (
          <div
            key={res.status + "-" + res.id}
            onClick={() => onResultTap(res)}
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
              <TypeBadge type={res.type} />
              <span
                style={{
                  fontSize: 11,
                  padding: "2px 9px",
                  borderRadius: 20,
                  fontWeight: 800,
                  ...statusStyle,
                }}
              >
                {statusText}
              </span>
            </div>
            <div style={{ fontSize: 15.5, fontWeight: 700, color: "#1C1C1E", marginTop: 7, lineHeight: 1.3 }}>
              {res.title}
            </div>
            <div style={{ fontSize: 12, color: "#8A8A8E", marginTop: 6 }}>{res.assignee}</div>
          </div>
        );
      })}
    </>
  );
}
