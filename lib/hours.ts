// 무인민원발급기 운영시간 계산 — 서버(정적 생성)와 브라우저(지금 이용 가능 배지)에서 함께 사용합니다.
// 시간은 모두 한국 표준시(Asia/Seoul) 기준이며, 값은 원본 데이터의 분 단위 정수입니다.

import type { Kiosk, Span } from "./types";

export function hhmm(min: number | null | undefined): string {
  if (min === null || min === undefined) return "";
  if (min >= 1440) return "24:00";
  return `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
}

/** 시간 범위를 사람이 읽는 문장으로 */
export function spanText(span: Span | null | undefined): string {
  if (!span) return "운영 안 함";
  if (span.start === 0 && span.end >= 1440) return "24시간";
  if (span.start === 0 && span.end === 0) return "24시간(원본 00:00–00:00)";
  if (span.start === span.end) return "운영시간 확인 필요";
  if (span.end === 0) return `${hhmm(span.start)}–24:00`;
  if (span.end < span.start) {
    return `${hhmm(span.start)}–다음 날 ${hhmm(span.end)}`;
  }
  return `${hhmm(span.start)}–${hhmm(span.end)}`;
}

export function weekdayText(k: Kiosk): string {
  return spanText(k.weekday);
}

export function weekendText(k: Kiosk): string {
  return k.holiday ? spanText(k.holiday) : "운영 안 함";
}

export const DAY_LABEL = ["일요일", "월요일", "화요일", "수요일", "목요일", "금요일", "토요일"];
export const DAY_SHORT = ["일", "월", "화", "수", "목", "금", "토"];

/** 법정공휴일 (2026-12-01 ~ 2027-12-31, 천문연구원 월력요항·정부 발표 기준).
 *  임시공휴일과 2028년 이후는 반영되어 있지 않습니다. */
const HOLIDAYS: Record<string, string> = {
  "2026-12-25": "기독탄신일",
  "2027-01-01": "신정",
  "2027-02-06": "설날 연휴",
  "2027-02-07": "설날",
  "2027-02-08": "설날 연휴",
  "2027-02-09": "대체공휴일(설날)",
  "2027-03-01": "삼일절",
  "2027-05-01": "노동절",
  "2027-05-03": "대체공휴일(노동절)",
  "2027-05-05": "어린이날",
  "2027-05-13": "부처님오신날",
  "2027-06-06": "현충일",
  "2027-07-17": "제헌절",
  "2027-07-19": "대체공휴일(제헌절)",
  "2027-08-15": "광복절",
  "2027-08-16": "대체공휴일(광복절)",
  "2027-09-14": "추석 연휴",
  "2027-09-15": "추석",
  "2027-09-16": "추석 연휴",
  "2027-10-03": "개천절",
  "2027-10-04": "대체공휴일(개천절)",
  "2027-10-09": "한글날",
  "2027-10-11": "대체공휴일(한글날)",
  "2027-12-25": "기독탄신일",
  "2027-12-27": "대체공휴일(기독탄신일)",
};

export type KstParts = {
  dateKey: string;
  year: number;
  month: number;
  day: number;
  weekday: number; // 0=일요일
  minutes: number;
  hour: number;
  minute: number;
};

export function kstParts(now: Date = new Date()): KstParts {
  const shifted = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  const year = shifted.getUTCFullYear();
  const month = shifted.getUTCMonth() + 1;
  const day = shifted.getUTCDate();
  const weekday = shifted.getUTCDay();
  const hour = shifted.getUTCHours();
  const minute = shifted.getUTCMinutes();
  return {
    dateKey: `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`,
    year,
    month,
    day,
    weekday,
    minutes: hour * 60 + minute,
    hour,
    minute,
  };
}

export function holidayName(dateKey: string): string | null {
  return HOLIDAYS[dateKey] ?? null;
}

/** 주말(토·일) 또는 공휴일이면 원본의 '공휴일 운영시간' 칸을 적용합니다. */
export function usesHolidaySpan(parts: KstParts): boolean {
  return parts.weekday === 0 || parts.weekday === 6 || Boolean(holidayName(parts.dateKey));
}

function spanFor(k: Pick<Kiosk, "weekday" | "holiday">, useHoliday: boolean): Span | null {
  return useHoliday ? k.holiday : k.weekday;
}

function inSpan(span: Span, minutes: number): boolean {
  if (span.start === 0 && span.end === 0) return true; // 원본 00:00–00:00은 24시간으로 해석
  if (span.start === span.end) return false;
  if (span.end >= span.start) return minutes >= span.start && minutes < span.end;
  // 자정을 넘기는 운영 (예: 05:00–익일 02:00)
  return minutes >= span.start || minutes < span.end;
}

export type OpenState = {
  state: "open" | "before" | "closed";
  label: string;
  detail: string;
  todayText: string;
  todayKind: "평일" | "주말·공휴일";
};

/** 지금 이 발급기를 이용할 수 있는지 */
export function openState(k: Pick<Kiosk, "weekday" | "holiday">, now: Date = new Date()): OpenState {
  const parts = kstParts(now);
  const holiday = usesHolidaySpan(parts);
  const today = spanFor(k, holiday);
  const todayText = spanText(today);
  const todayKind = holiday ? "주말·공휴일" : "평일";

  if (today && inSpan(today, parts.minutes)) {
    return {
      state: "open",
      label: "지금 이용 가능",
      detail: today.start === 0 && (today.end >= 1440 || today.end === 0) ? "24시간" : `${hhmm(today.end)}까지`,
      todayText,
      todayKind,
    };
  }

  if (today && !inSpan(today, parts.minutes) && parts.minutes < today.start) {
    return { state: "before", label: "이용 전", detail: `${hhmm(today.start)}부터`, todayText, todayKind };
  }

  // 다음 운영일 찾기 (최대 7일)
  for (let i = 1; i <= 7; i++) {
    const future = kstParts(new Date(now.getTime() + i * 24 * 60 * 60 * 1000));
    const span = spanFor(k, usesHolidaySpan(future));
    if (!span) continue;
    const dayName = i === 1 ? "내일" : `${DAY_SHORT[future.weekday]}요일`;
    return {
      state: "closed",
      label: today ? "운영 종료" : "오늘 운영 안 함",
      detail: `${dayName} ${hhmm(span.start)}부터`,
      todayText,
      todayKind,
    };
  }

  return { state: "closed", label: "오늘 운영 안 함", detail: "운영시간 미등록", todayText, todayKind };
}

/** 목록 카드에 넘기는 압축 시간표: "0530-2300|0530-2300" 또는 "-|0530-2300" */
export function compactSpan(span: Span | null): string {
  if (!span) return "-";
  return `${String(span.start).padStart(4, "0")}-${String(span.end).padStart(4, "0")}`;
}

export function kioskCompactHours(k: Pick<Kiosk, "weekday" | "holiday">): string {
  return `${compactSpan(k.weekday)}|${compactSpan(k.holiday)}`;
}

export function parseCompactSpans(s: string): { weekday: Span | null; holiday: Span | null } {
  const [a, b] = s.split("|");
  const parse = (v: string): Span | null => {
    if (!v || v === "-") return null;
    // 두 형식을 모두 받는다: "0530-2300"(카드용) / "05:30-23:00"(검색 색인 JSON)
    const [start, end] = v.replace(/:/g, "").trim().split("-");
    if (!start || !end || start.length !== 4 || end.length !== 4) return null;
    return { start: Number(start.slice(0, 2)) * 60 + Number(start.slice(2)), end: Number(end.slice(0, 2)) * 60 + Number(end.slice(2)) };
  };
  return { weekday: parse(a), holiday: parse(b) };
}

/** 목록/카드용 한 줄 요약 */
export function hoursPair(k: Kiosk): { weekday: string; weekend: string } {
  return { weekday: weekdayText(k), weekend: weekendText(k) };
}

export function todayLabel(now: Date = new Date()): string {
  const p = kstParts(now);
  const h = holidayName(p.dateKey);
  return `${p.month}월 ${p.day}일 ${DAY_LABEL[p.weekday]}${h ? ` · ${h}` : ""} ${String(p.hour).padStart(2, "0")}:${String(p.minute).padStart(2, "0")}`;
}
