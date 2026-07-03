import type { EventItem, SwipeDir } from "@/lib/types";
import { dDayText, hourLabel } from "@/lib/format";
import TypeBadge from "./TypeBadge";

interface Group {
  none: boolean;
  eventId?: string;
  firstIndex: number;
  span: number;
}

export default function HomeTab({
  slots,
  eventsById,
  swipeId,
  swipeDir,
  onCardPointerDown,
  onCardPointerUp,
  onEdit,
  onDeleteRequest,
  onComplete,
}: {
  slots: (string | null)[];
  eventsById: Record<string, EventItem>;
  swipeId: string | null;
  swipeDir: SwipeDir;
  onCardPointerDown: (key: string, e: React.PointerEvent) => void;
  onCardPointerUp: (key: string, allowRight: boolean, onTap: () => void, e: React.PointerEvent) => void;
  onEdit: (eventId: string) => void;
  onDeleteRequest: (eventId: string) => void;
  onComplete: (eventId: string) => void;
}) {
  const groups: Group[] = [];
  for (let i = 0; i < slots.length; i++) {
    const id = slots[i];
    if (id === null) {
      groups.push({ none: true, firstIndex: i, span: 1 });
    } else if (i > 0 && slots[i - 1] === id) {
      groups[groups.length - 1].span += 1;
    } else {
      groups.push({ none: false, eventId: id, firstIndex: i, span: 1 });
    }
  }

  return (
    <>
      {groups.map((g, gi) => {
        const startLabel = hourLabel(g.firstIndex);
        const endLabel = hourLabel(g.firstIndex + g.span);
        const timeLabel = `${startLabel}–${endLabel}`;

        if (g.none) {
          return (
            <div key={"none-" + gi} style={{ margin: "0 16px 10px", position: "relative", minHeight: 56 }}>
              <div
                style={{
                  height: 56,
                  border: "1.5px dashed #D1D1D6",
                  borderRadius: 16,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  color: "#B0B0B5",
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                <span>{timeLabel}</span>
                <span>·</span>
                <span>없음</span>
              </div>
            </div>
          );
        }

        const ev = eventsById[g.eventId!];
        const key = "b-" + g.eventId;
        const dx = swipeId === key ? (swipeDir === "left" ? -152 : swipeDir === "right" ? 96 : 0) : 0;
        const eventId = g.eventId!;

        return (
          <div key={key} style={{ margin: "0 16px 10px", position: "relative", minHeight: 56 }}>
            <div
              onClick={() => onComplete(eventId)}
              style={{
                position: "absolute",
                inset: 0,
                background: "#22C55E",
                borderRadius: 16,
                display: "flex",
                alignItems: "center",
                paddingLeft: 22,
                cursor: "pointer",
              }}
            >
              <span style={{ color: "#fff", fontWeight: 700, fontSize: 14 }}>✓ 완료 처리</span>
            </div>
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: 16,
                overflow: "hidden",
                display: "flex",
                justifyContent: "flex-end",
              }}
            >
              <div
                onClick={() => onEdit(eventId)}
                style={{
                  width: 76,
                  height: "100%",
                  background: "#3B82F6",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                수정
              </div>
              <div
                onClick={() => onDeleteRequest(eventId)}
                style={{
                  width: 76,
                  height: "100%",
                  background: "#EF4444",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                삭제
              </div>
            </div>
            <div
              onPointerDown={(e) => onCardPointerDown(key, e)}
              onPointerUp={(e) => onCardPointerUp(key, true, () => onEdit(eventId), e)}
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
                <span style={{ fontSize: 12, color: "#8A8A8E", fontWeight: 700 }}>{timeLabel}</span>
                <TypeBadge type={ev.type} />
              </div>
              <div style={{ fontSize: 16, fontWeight: 700, color: "#1C1C1E", marginTop: 6, lineHeight: 1.3 }}>
                {ev.title}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 7, marginTop: 7, flexWrap: "wrap" }}>
                <span style={{ fontSize: 12, color: "#8A8A8E" }}>{ev.assignee}</span>
                <span style={{ fontSize: 12, color: "#C7C7CC" }}>·</span>
                <span style={{ fontSize: 12, color: "#8A8A8E", fontWeight: 600 }}>{dDayText(ev.deadline)}</span>
                {ev.urgent && (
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
          </div>
        );
      })}
    </>
  );
}
