import fs from "node:fs";
import path from "node:path";
import type { Kiosk, Meta, Region, Sigungu } from "./types";

// 발급기 5,800여 건은 타입 추론 비용이 커서 JSON import 대신 파일로 읽습니다.
// 모든 페이지는 빌드 시점에 정적으로 생성되므로 런타임 파일 접근은 일어나지 않습니다.
function readJson<T>(name: string): T {
  const file = path.join(process.cwd(), "data", name);
  return JSON.parse(fs.readFileSync(file, "utf8")) as T;
}

export const kiosks = readJson<Kiosk[]>("kiosks.json");
export const regions = readJson<Region[]>("regions.json");
export const meta = readJson<Meta>("meta.json");

/** 상세 페이지가 만들어지는 발급기 (24시간 운영 + 주말·공휴일 운영 중 늦게까지 하는 곳) */
export const detailKiosks = kiosks.filter((k) => k.detail_page);

const bySlug = new Map(kiosks.map((k) => [k.slug, k]));
const bySido = new Map<string, Kiosk[]>();
for (const k of kiosks) {
  const arr = bySido.get(k.sidoSlug);
  if (arr) arr.push(k);
  else bySido.set(k.sidoSlug, [k]);
}

export function getRegion(sidoSlug: string): Region | undefined {
  return regions.find((r) => r.slug === sidoSlug);
}

export function getSigungu(sidoSlug: string, sigunguSlug: string): { region: Region; sigungu: Sigungu } | undefined {
  const region = getRegion(sidoSlug);
  if (!region) return undefined;
  const sigungu = region.sigungu.find((s) => s.slug === sigunguSlug);
  if (!sigungu) return undefined;
  return { region, sigungu };
}

export function kiosksInSido(sidoSlug: string): Kiosk[] {
  return bySido.get(sidoSlug) ?? [];
}

export function kiosksInSigungu(sidoSlug: string, sigunguSlug: string): Kiosk[] {
  return (bySido.get(sidoSlug) ?? []).filter((k) => k.sigunguSlug === sigunguSlug);
}

export function getKiosk(slug: string): Kiosk | undefined {
  return bySlug.get(slug);
}

/** 같은 시·군·구에서 조건이 비슷한 발급기 (좌표가 없어 거리 대신 같은 지역·운영조건으로 고릅니다) */
export function nearbyKiosks(k: Kiosk, limit = 5): Kiosk[] {
  const pool = kiosksInSigungu(k.sidoSlug, k.sigunguSlug).filter((x) => x.slug !== k.slug);
  const score = (x: Kiosk) =>
    (x.is24 ? 8 : 0) + (x.weekend ? 4 : 0) + (x.fam ? 2 : 0) + (x.detail_page ? 1 : 0);
  return pool
    .sort((a, b) => score(b) - score(a) || a.name.localeCompare(b.name, "ko"))
    .slice(0, limit);
}

/** 목록 정렬: 24시간 → 주말·공휴일 → 이름 */
export function sortByConvenience(list: Kiosk[]): Kiosk[] {
  return [...list].sort((a, b) => {
    if (a.is24 !== b.is24) return a.is24 ? -1 : 1;
    if (a.weekend !== b.weekend) return a.weekend ? -1 : 1;
    const aEnd = a.weekday?.end ?? 0;
    const bEnd = b.weekday?.end ?? 0;
    if (aEnd !== bEnd) return bEnd - aEnd;
    return a.name.localeCompare(b.name, "ko");
  });
}

export type GroupStats = {
  count: number;
  is24: number;
  weekend: number;
  night: number;
  fam: number;
  reg: number;
};

export function groupStats(list: Kiosk[]): GroupStats {
  return {
    count: list.length,
    is24: list.filter((k) => k.is24).length,
    weekend: list.filter((k) => k.weekend).length,
    night: list.filter((k) => k.night).length,
    fam: list.filter((k) => k.fam).length,
    reg: list.filter((k) => k.reg).length,
  };
}
