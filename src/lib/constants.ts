import type { EventType, Priority, ProjectTemplateKey, RecurrenceChoice } from "./types";

export const TYPE_META: Record<EventType, { label: string; color: string; bg: string }> = {
  recurring: { label: "반복", color: "#2563EB", bg: "#EAF1FF" },
  project: { label: "프로젝트", color: "#7C3AED", bg: "#F3EDFF" },
  adhoc: { label: "수시", color: "#EA580C", bg: "#FFF1E7" },
  collection: { label: "취합", color: "#059669", bg: "#E7F8F0" },
};

export const PRIORITY_LABEL: Record<Priority, string> = {
  low: "낮음",
  medium: "보통",
  high: "높음",
};

export const DAY_NAMES = ["일", "월", "화", "수", "목", "금", "토"];

// Fixed "today" to match PRD v3 scenario date; in production this comes from the server clock.
export const TODAY = "2026-07-03";

export const RECURRENCE_LABEL: Record<RecurrenceChoice, string> = {
  monthly: "매월",
  quarterly: "매분기",
  custom: "특정시기",
};

export const PROJECT_TEMPLATE_LABEL: Record<ProjectTemplateKey, string> = {
  reorg: "조직개편",
  policy: "정책수립",
  facility: "시설공사",
  event: "행사",
};

// Deterministic placeholder for "AI 분해 생성" — swap for a real Claude API call per PRD v3 8장 when ready.
export const PROJECT_TEMPLATES: Record<ProjectTemplateKey, string[]> = {
  reorg: ["현황 진단 및 문제점 분석", "개편안 초안 작성", "부서 의견수렴", "개편안 확정 및 보고", "시행 및 사후 모니터링"],
  policy: ["관련 법령·사례 조사", "정책안 초안 작성", "이해관계자 협의", "정책안 확정", "시행계획 수립"],
  facility: ["설계 검토", "예산 확보", "발주 및 계약", "공사 진행 점검", "준공 검사"],
  event: ["행사 기획안 작성", "예산·장소 확정", "홍보 및 참가자 모집", "행사 운영", "결과 보고"],
};
