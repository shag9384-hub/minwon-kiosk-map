import type { Kiosk } from "./types";
import { absUrl } from "./site";
import { hhmm } from "./hours";

/** 무인민원발급기 — 장소(Place) + 운영시간 구조화 데이터 */
export function kioskJsonLd(k: Kiosk) {
  const spec: Record<string, unknown>[] = [];
  const push = (days: string[], span: { start: number; end: number } | null) => {
    if (!span) return;
    const overnight = span.end < span.start;
    spec.push({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: days.map((d) => `https://schema.org/${d}`),
      opens: hhmm(span.start),
      closes: hhmm(overnight ? span.start + (span.end - span.start + 1440) % 1440 : span.end),
    });
  };
  push(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], k.weekday);
  push(["Saturday", "Sunday"], k.holiday);

  return {
    "@context": "https://schema.org",
    "@type": "Place",
    "@id": absUrl(`/kiosk/${k.slug}#kiosk`),
    name: `${k.name} 무인민원발급기`,
    url: absUrl(`/kiosk/${k.slug}`),
    address: {
      "@type": "PostalAddress",
      streetAddress: k.address,
      addressLocality: k.sigungu,
      addressRegion: k.sidoFull,
      addressCountry: "KR",
    },
    ...(spec.length ? { openingHoursSpecification: spec } : {}),
    areaServed: `${k.sido} ${k.sigungu}`,
    description: `${k.sido} ${k.sigungu} ${k.name} 무인민원발급기. ${k.is24 ? "24시간 운영. " : ""}${
      k.holiday ? "주말·공휴일 운영. " : ""
    }${k.fam ? "가족관계증명서 발급 가능. " : ""}${k.reg ? "등기사항증명서 발급 가능." : ""}`.trim(),
  };
}
