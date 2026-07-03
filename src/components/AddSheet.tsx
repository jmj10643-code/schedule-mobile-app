import { PRIORITY_LABEL, PROJECT_TEMPLATE_LABEL, RECURRENCE_LABEL, TYPE_META } from "@/lib/constants";
import { diffDays } from "@/lib/format";
import type { AddSheetState, EventType, Priority, ProjectTemplateKey, RecurrenceChoice, WbsStep } from "@/lib/types";

const TYPE_ORDER: EventType[] = ["adhoc", "recurring", "collection", "project"];
const PRIORITIES: Priority[] = ["low", "medium", "high"];
const RECURRENCES: RecurrenceChoice[] = ["monthly", "quarterly", "custom"];
const TEMPLATES = Object.keys(PROJECT_TEMPLATE_LABEL) as ProjectTemplateKey[];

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
  background: "#fff",
  minHeight: 44,
};

export default function AddSheet({
  state,
  onClose,
  onFieldChange,
  onGenerateWbs,
  onWbsStepChange,
  onWbsStepRemove,
  onWbsStepAdd,
  onSubmit,
}: {
  state: AddSheetState;
  onClose: () => void;
  onFieldChange: <K extends keyof AddSheetState>(key: K, value: AddSheetState[K]) => void;
  onGenerateWbs: () => void;
  onWbsStepChange: (idx: number, key: keyof WbsStep, value: string) => void;
  onWbsStepRemove: (idx: number) => void;
  onWbsStepAdd: () => void;
  onSubmit: () => void;
}) {
  const isProject = state.type === "project";
  const isRecurring = state.type === "recurring";
  const isAdhoc = state.type === "adhoc";
  const wbsReady = isProject && !!state.wbsSteps;
  const wbsEmpty = isProject && !state.wbsSteps;
  const showFooterSubmit = !isProject || wbsReady;
  const showsUrgentHint = isAdhoc && state.deadline && diffDays(state.deadline) <= 3;

  return (
    <>
      <div onClick={onClose} style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.38)", zIndex: 44 }} />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 45,
          background: "#fff",
          borderRadius: "24px 24px 0 0",
          maxHeight: "86%",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 -8px 30px rgba(0,0,0,0.18)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "center", padding: "10px 0 4px", flexShrink: 0 }}>
          <div style={{ width: 36, height: 5, borderRadius: 3, background: "#D1D1D6" }} />
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "6px 20px 14px", flexShrink: 0 }}>
          <div style={{ fontSize: 17, fontWeight: 800, color: "#1C1C1E" }}>새 일정 등록</div>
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
          <div style={fieldLabelStyle}>유형</div>
          <div style={{ display: "flex", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
            {TYPE_ORDER.map((t) => {
              const active = state.type === t;
              const meta = TYPE_META[t];
              return (
                <div
                  key={t}
                  onClick={() => onFieldChange("type", t)}
                  style={{
                    flex: 1,
                    textAlign: "center",
                    padding: "10px 0",
                    borderRadius: 12,
                    fontSize: 13.5,
                    fontWeight: 700,
                    minWidth: 70,
                    cursor: "pointer",
                    background: active ? meta.color : "#F0F0F2",
                    color: active ? "#fff" : "#3C3C43",
                  }}
                >
                  {meta.label}
                </div>
              );
            })}
          </div>

          {isAdhoc && (
            <div style={{ fontSize: 11.5, color: "#8A8A8E", margin: "8px 0 4px" }}>
              접수~기한이 3일 이내면 자동으로 <span style={{ color: "#DC2626", fontWeight: 700 }}>긴급</span> 태그가 붙습니다
              {showsUrgentHint ? " (이 기한이면 지금 긴급으로 태그됩니다)" : ""}
            </div>
          )}

          <div style={fieldLabelStyle}>{isProject ? "프로젝트명" : "제목"}</div>
          <input
            value={state.title}
            onChange={(e) => onFieldChange("title", e.target.value)}
            placeholder={isProject ? "예: 기획실 조직개편 추진" : "예: 국정감사 자료요청 대응"}
            style={inputStyle}
          />

          {isProject && (
            <>
              <div style={fieldLabelStyle}>목표</div>
              <textarea
                value={state.goal}
                onChange={(e) => onFieldChange("goal", e.target.value)}
                rows={2}
                placeholder="예: 조직 효율화를 위한 기획실 개편안 수립"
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
                  marginBottom: 2,
                }}
              />
            </>
          )}

          <div style={fieldLabelStyle}>담당자</div>
          <input
            value={state.assignee}
            onChange={(e) => onFieldChange("assignee", e.target.value)}
            placeholder="예: 김주무관"
            style={inputStyle}
          />

          <div style={fieldLabelStyle}>{isProject ? "최종기한" : "기한"}</div>
          <input
            type="date"
            value={state.deadline}
            onChange={(e) => onFieldChange("deadline", e.target.value)}
            style={inputStyle}
          />

          {isProject && (
            <>
              <div style={fieldLabelStyle}>프로젝트 유형 (표준 WBS 템플릿)</div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
                {TEMPLATES.map((t) => {
                  const active = state.projectTemplate === t;
                  return (
                    <div
                      key={t}
                      onClick={() => onFieldChange("projectTemplate", t)}
                      style={{
                        flex: 1,
                        textAlign: "center",
                        padding: "10px 0",
                        borderRadius: 12,
                        fontSize: 13,
                        fontWeight: 700,
                        minWidth: 70,
                        cursor: "pointer",
                        background: active ? "#7C3AED" : "#F0F0F2",
                        color: active ? "#fff" : "#3C3C43",
                      }}
                    >
                      {PROJECT_TEMPLATE_LABEL[t]}
                    </div>
                  );
                })}
              </div>

              {wbsEmpty && (
                <div
                  onClick={onGenerateWbs}
                  style={{
                    textAlign: "center",
                    padding: "13px 0",
                    borderRadius: 14,
                    fontSize: 14.5,
                    fontWeight: 700,
                    marginBottom: 14,
                    cursor: "pointer",
                    background: state.aiLoading ? "#E4E4E9" : "#7C3AED",
                    color: state.aiLoading ? "#8A8A8E" : "#fff",
                  }}
                >
                  {state.aiLoading ? "AI가 단계를 분해하는 중..." : "✦ AI 분해 생성"}
                </div>
              )}

              {wbsReady && (
                <>
                  <div style={fieldLabelStyle}>AI가 제안한 단계 (검토 후 수정 가능)</div>
                  {state.wbsSteps!.map((w, i) => (
                    <div
                      key={i}
                      style={{
                        display: "flex",
                        gap: 8,
                        alignItems: "center",
                        marginBottom: 8,
                        background: "#F7F7F9",
                        borderRadius: 12,
                        padding: 10,
                      }}
                    >
                      <div style={{ flex: 1 }}>
                        <input
                          value={w.title}
                          onChange={(e) => onWbsStepChange(i, "title", e.target.value)}
                          style={{
                            width: "100%",
                            boxSizing: "border-box",
                            border: "1px solid #E4E4E9",
                            borderRadius: 8,
                            padding: "8px 10px",
                            fontSize: 13.5,
                            fontFamily: "inherit",
                            color: "#1C1C1E",
                            marginBottom: 5,
                          }}
                        />
                        <input
                          type="date"
                          value={w.deadline}
                          onChange={(e) => onWbsStepChange(i, "deadline", e.target.value)}
                          style={{
                            width: "100%",
                            boxSizing: "border-box",
                            border: "1px solid #E4E4E9",
                            borderRadius: 8,
                            padding: "6px 10px",
                            fontSize: 12.5,
                            fontFamily: "inherit",
                            color: "#8A8A8E",
                          }}
                        />
                      </div>
                      <div
                        onClick={() => onWbsStepRemove(i)}
                        style={{
                          width: 26,
                          height: 26,
                          borderRadius: 13,
                          background: "#F0F0F2",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "#8A8A8E",
                          fontSize: 13,
                          fontWeight: 700,
                          flexShrink: 0,
                          cursor: "pointer",
                        }}
                      >
                        ✕
                      </div>
                    </div>
                  ))}
                  <div
                    onClick={onWbsStepAdd}
                    style={{ textAlign: "center", padding: "10px 0", color: "#2563EB", fontSize: 13.5, fontWeight: 700, marginBottom: 4, cursor: "pointer" }}
                  >
                    + 단계 추가
                  </div>
                </>
              )}
            </>
          )}

          {!isProject && (
            <>
              <div style={fieldLabelStyle}>우선순위</div>
              <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
                {PRIORITIES.map((p) => {
                  const active = state.priority === p;
                  return (
                    <div
                      key={p}
                      onClick={() => onFieldChange("priority", p)}
                      style={{
                        flex: 1,
                        textAlign: "center",
                        padding: "10px 0",
                        borderRadius: 12,
                        fontSize: 13.5,
                        fontWeight: 700,
                        cursor: "pointer",
                        background: active ? "#2563EB" : "#F0F0F2",
                        color: active ? "#fff" : "#3C3C43",
                      }}
                    >
                      {PRIORITY_LABEL[p]}
                    </div>
                  );
                })}
              </div>

              {isRecurring && (
                <>
                  <div style={fieldLabelStyle}>반복 주기</div>
                  <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
                    {RECURRENCES.map((r) => {
                      const active = state.recurrence === r;
                      return (
                        <div
                          key={r}
                          onClick={() => onFieldChange("recurrence", r)}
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
                          {RECURRENCE_LABEL[r]}
                        </div>
                      );
                    })}
                  </div>
                </>
              )}

              <div style={fieldLabelStyle}>메모</div>
              <textarea
                value={state.memo}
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
            </>
          )}
        </div>

        {showFooterSubmit && (
          <div style={{ display: "flex", gap: 10, padding: "12px 20px 22px", borderTop: "1px solid #F0F0F2", flexShrink: 0 }}>
            <div
              onClick={onSubmit}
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
              {isProject ? "확정 등록" : "등록"}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
