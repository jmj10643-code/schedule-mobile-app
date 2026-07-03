import { PRIORITY_LABEL } from "@/lib/constants";
import type { Priority, ScopeChoice, SheetState } from "@/lib/types";

const PRIORITIES: Priority[] = ["low", "medium", "high"];
const SCOPES: { id: ScopeChoice; label: string }[] = [
  { id: "this", label: "이번 일정만" },
  { id: "following", label: "이후 전체" },
];

export default function DetailSheet({
  sheet,
  onClose,
  onFieldChange,
  onSave,
  onSaveMemoOnly,
  onComplete,
  onReopen,
  onPlaceNow,
}: {
  sheet: SheetState;
  onClose: () => void;
  onFieldChange: <K extends keyof SheetState>(key: K, value: SheetState[K]) => void;
  onSave: () => void;
  onSaveMemoOnly: () => void;
  onComplete: () => void;
  onReopen: () => void;
  onPlaceNow: () => void;
}) {
  const isCompletedSource = sheet.source === "completed";
  const isBacklogSource = sheet.source === "backlog";
  const fieldLabelStyle: React.CSSProperties = { fontSize: 12.5, fontWeight: 700, color: "#8A8A8E", margin: "14px 0 6px" };
  const inputStyle: React.CSSProperties = {
    width: "100%",
    boxSizing: "border-box",
    border: "1px solid #E4E4E9",
    borderRadius: 12,
    padding: "11px 12px",
    fontSize: 15,
    fontFamily: "inherit",
    color: "#1C1C1E",
    marginBottom: 2,
    background: isCompletedSource ? "#F7F7F9" : "#fff",
    minHeight: 44,
  };

  return (
    <>
      <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.38)", zIndex: 40 }} />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 41,
          background: "#fff",
          borderRadius: "24px 24px 0 0",
          maxHeight: "82%",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 -8px 30px rgba(0,0,0,0.18)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "center", padding: "10px 0 4px", flexShrink: 0 }}>
          <div style={{ width: 36, height: 5, borderRadius: 3, background: "#D1D1D6" }} />
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "6px 20px 14px", flexShrink: 0 }}>
          <div style={{ fontSize: 17, fontWeight: 800, color: "#1C1C1E" }}>
            {isCompletedSource ? "완료된 일정" : isBacklogSource ? "대기열 일정" : "일정 상세"}
          </div>
          <div
            onClick={onClose}
            style={{
              width: 28,
              height: 28,
              borderRadius: 14,
              background: "#F0F0F2",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#8A8A8E",
              fontSize: 15,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            ✕
          </div>
        </div>
        <div style={{ flex: 1, overflow: "auto", padding: "0 20px 12px" }}>
          <div style={fieldLabelStyle}>제목</div>
          <input
            value={sheet.title}
            onChange={(e) => onFieldChange("title", e.target.value)}
            disabled={isCompletedSource}
            style={inputStyle}
          />

          <div style={fieldLabelStyle}>담당자</div>
          <input
            value={sheet.assignee}
            onChange={(e) => onFieldChange("assignee", e.target.value)}
            disabled={isCompletedSource}
            style={inputStyle}
          />

          <div style={fieldLabelStyle}>기한</div>
          <input
            type="date"
            value={sheet.deadline}
            onChange={(e) => onFieldChange("deadline", e.target.value)}
            disabled={isCompletedSource}
            style={inputStyle}
          />

          <div style={fieldLabelStyle}>우선순위</div>
          <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
            {PRIORITIES.map((p) => {
              const active = sheet.priority === p;
              return (
                <div
                  key={p}
                  onClick={() => !isCompletedSource && onFieldChange("priority", p)}
                  style={{
                    flex: 1,
                    textAlign: "center",
                    padding: "10px 0",
                    borderRadius: 12,
                    fontSize: 13.5,
                    fontWeight: 700,
                    cursor: isCompletedSource ? "default" : "pointer",
                    background: active ? "#2563EB" : "#F0F0F2",
                    color: active ? "#fff" : "#3C3C43",
                  }}
                >
                  {PRIORITY_LABEL[p]}
                </div>
              );
            })}
          </div>

          {sheet.recurring && !isCompletedSource && (
            <>
              <div style={fieldLabelStyle}>반복 일정 수정 범위</div>
              <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
                {SCOPES.map((s) => {
                  const active = sheet.scope === s.id;
                  return (
                    <div
                      key={s.id}
                      onClick={() => onFieldChange("scope", s.id)}
                      style={{
                        flex: 1,
                        textAlign: "center",
                        padding: "10px 0",
                        borderRadius: 12,
                        fontSize: 13,
                        fontWeight: 700,
                        cursor: "pointer",
                        background: active ? "#2563EB" : "#F0F0F2",
                        color: active ? "#fff" : "#3C3C43",
                      }}
                    >
                      {s.label}
                    </div>
                  );
                })}
              </div>
            </>
          )}

          <div style={fieldLabelStyle}>메모</div>
          <textarea
            value={sheet.memo}
            onChange={(e) => onFieldChange("memo", e.target.value)}
            rows={3}
            style={{
              width: "100%",
              boxSizing: "border-box",
              border: "1px solid #E4E4E9",
              borderRadius: 12,
              padding: "10px 12px",
              fontSize: 14.5,
              fontFamily: "inherit",
              color: "#1C1C1E",
              resize: "none",
              marginBottom: 6,
            }}
          />
        </div>
        <div style={{ display: "flex", gap: 10, padding: "12px 20px 22px", borderTop: "1px solid #F0F0F2", flexShrink: 0 }}>
          {sheet.source === "home" && (
            <>
              <div
                onClick={onSave}
                style={{
                  flex: 1,
                  background: "#2563EB",
                  color: "#fff",
                  textAlign: "center",
                  padding: "14px 0",
                  borderRadius: 14,
                  fontSize: 15.5,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                저장
              </div>
              <div
                onClick={onComplete}
                style={{
                  flex: 1,
                  background: "#22C55E",
                  color: "#fff",
                  textAlign: "center",
                  padding: "14px 0",
                  borderRadius: 14,
                  fontSize: 15.5,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                완료 처리
              </div>
            </>
          )}
          {isBacklogSource && (
            <>
              <div
                onClick={onSave}
                style={{
                  flex: 1,
                  background: "#F0F0F2",
                  color: "#1C1C1E",
                  textAlign: "center",
                  padding: "14px 0",
                  borderRadius: 14,
                  fontSize: 15.5,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                저장
              </div>
              <div
                onClick={onPlaceNow}
                style={{
                  flex: 1,
                  background: "#2563EB",
                  color: "#fff",
                  textAlign: "center",
                  padding: "14px 0",
                  borderRadius: 14,
                  fontSize: 15.5,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                지금 배치하기
              </div>
            </>
          )}
          {isCompletedSource && (
            <>
              <div
                onClick={onSaveMemoOnly}
                style={{
                  flex: 1,
                  background: "#F0F0F2",
                  color: "#1C1C1E",
                  textAlign: "center",
                  padding: "14px 0",
                  borderRadius: 14,
                  fontSize: 15.5,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                메모 저장
              </div>
              <div
                onClick={onReopen}
                style={{
                  flex: 1,
                  background: "#F59E0B",
                  color: "#fff",
                  textAlign: "center",
                  padding: "14px 0",
                  borderRadius: 14,
                  fontSize: 15.5,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                완료 취소
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
