import { DAY_NAMES, TODAY } from "./constants";

export function diffDays(dateStr: string): number {
  const a = new Date(TODAY + "T00:00:00");
  const b = new Date(dateStr + "T00:00:00");
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

export function dDayText(dateStr: string): string {
  const n = diffDays(dateStr);
  if (n === 0) return "D-day";
  if (n > 0) return "D-" + n;
  return "D+" + Math.abs(n);
}

export function fmtDate(d: Date): string {
  return (
    String(d.getMonth() + 1).padStart(2, "0") +
    "월 " +
    String(d.getDate()).padStart(2, "0") +
    "일 (" +
    DAY_NAMES[d.getDay()] +
    ")"
  );
}

export function fmtTime(d: Date): string {
  return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
}

// Today's schedule blocks start at 09:00 in 30-minute increments (PRD v3: 8-hour / 16-block day).
export function hourLabel(idx: number): string {
  const totalMin = 9 * 60 + idx * 30;
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
}

export function addDays(dateStr: string, n: number): string {
  const d = new Date(dateStr + "T00:00:00");
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Evenly spread n step deadlines between startStr and endStr (inclusive of endStr). */
export function computeStepDates(startStr: string, endStr: string, n: number): string[] {
  const start = new Date(startStr + "T00:00:00");
  const end = new Date(endStr + "T00:00:00");
  const totalDays = Math.max(n, Math.round((end.getTime() - start.getTime()) / 86400000));
  const out: string[] = [];
  for (let i = 1; i <= n; i++) out.push(addDays(startStr, Math.round((totalDays * i) / n)));
  return out;
}
