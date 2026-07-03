import type { CompletedItem, SwipeDir } from "@/lib/types";
import TypeBadge from "./TypeBadge";

export default function CompletedTab({
  completed,
  swipeId,
  swipeDir,
  onCardPointerDown,
  onCardPointerUp,
  onOpenDetail,
  onReopenRequest,
}: {
  completed: CompletedItem[];
  swipeId: string | null;
  swipeDir: SwipeDir;
  onCardPointerDown: (key: string, e: React.PointerEvent) => void;
  onCardPointerUp: (key: string, allowRight: boolean, onTap: () => void, e: React.PointerEvent) => void;
  onOpenDetail: (eventId: string) => void;
  onReopenRequest: (eventId: string) => void;
}) {
  if (completed.length === 0) {
    return (
      <div style={{ padding: "80px 32px", textAlign: "center", color: "#B0B0B5", fontSize: 14 }}>
        아직 완료 처리된 일정이 없습니다
      </div>
    );
  }

  const dateOrder: string[] = [];
  const byDate: Record<string, CompletedItem[]> = {};
  completed.forEach((item) => {
    if (!byDate[item.completedDate]) {
      byDate[item.completedDate] = [];
      dateOrder.push(item.completedDate);
    }
    byDate[item.completedDate].push(item);
  });

  return (
    <>
      {dateOrder.map((dateLabel) => (
        <div key={dateLabel}>
          <div style={{ padding: "4px 20px 2px", fontSize: 12.5, fontWeight: 700, color: "#8A8A8E", marginTop: 6 }}>
            {dateLabel}
          </div>
          {byDate[dateLabel].map((item) => {
            const key = "c-" + item.id;
            const dx = swipeId === key ? (swipeDir === "left" ? -128 : 0) : 0;
            return (
              <div key={key} style={{ margin: "6px 16px 0", position: "relative", minHeight: 64 }}>
                <div
                  onClick={() => onReopenRequest(item.id)}
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: "#F59E0B",
                    borderRadius: 16,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-end",
                    paddingRight: 22,
                    cursor: "pointer",
                  }}
                >
                  <span style={{ color: "#fff", fontWeight: 700, fontSize: 13 }}>완료 취소</span>
                </div>
                <div
                  onPointerDown={(e) => onCardPointerDown(key, e)}
                  onPointerUp={(e) => onCardPointerUp(key, false, () => onOpenDetail(item.id), e)}
                  style={{
                    background: "#fff",
                    borderRadius: 16,
                    padding: "14px 16px",
                    position: "relative",
                    zIndex: 1,
                    boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
                    transform: `translateX(${dx}px)`,
                    transition: "transform .25s ease",
                    touchAction: "pan-y",
                    cursor: "pointer",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8 }}>
                    <TypeBadge type={item.type} />
                    <span style={{ fontSize: 11.5, color: "#8A8A8E" }}>완료 · {item.completedTime}</span>
                  </div>
                  <div
                    style={{
                      fontSize: 15.5,
                      fontWeight: 700,
                      color: "#1C1C1E",
                      marginTop: 6,
                      lineHeight: 1.3,
                      textDecoration: "line-through",
                      textDecorationColor: "#C7C7CC",
                    }}
                  >
                    {item.title}
                  </div>
                  <div style={{ fontSize: 12, color: "#8A8A8E", marginTop: 6 }}>{item.assignee} 처리</div>
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </>
  );
}
