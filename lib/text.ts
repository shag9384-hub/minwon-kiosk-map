import type { Kiosk, Region, Sigungu } from "./types";
import { groupStats } from "./data";
import { hhmm, hoursPair, spanText } from "./hours";

export type Faq = { q: string; a: string };

/** 마지막 글자의 받침 유무에 따라 조사를 고릅니다. */
export function josa(word: string, withBatchim: string, withoutBatchim: string): string {
  const last = word.trim().slice(-1);
  const code = last.charCodeAt(0);
  if (code >= 0xac00 && code <= 0xd7a3) {
    return (code - 0xac00) % 28 > 0 ? withBatchim : withoutBatchim;
  }
  return withBatchim;
}

export const DATA_NOTE =
  "행정안전부 「전국무인민원발급정보표준데이터」를 2026년 12월 2일 기준으로 내려받아 정리했습니다. 운영시간·발급 가능 서류는 지자체가 신고한 값이며, 원본도 수시로 바뀝니다. 실제 운영은 기기 고장·점검·기관 사정으로 달라질 수 있으니 방문 전에 관리기관이나 정부24 무인민원발급안내에서 한 번 더 확인하세요.";

export const SOURCE_NOTE =
  "원본에는 발급기 좌표와 관리기관 전화번호가 들어 있지 않습니다. 그래서 지도는 주소 검색으로 연결하고, 문의는 관리기관 이름과 기관 누리집 링크로 안내합니다.";

function names(list: Kiosk[], max = 3) {
  const picked = list.slice(0, max).map((k) => k.name);
  return picked.join(", ") + (list.length > max ? ` 외 ${list.length - max}곳` : "");
}

/** 지역 문서에 쓰는 한 문장 요약 */
function statSentence(place: string, s: ReturnType<typeof groupStats>) {
  return `${place}에는 무인민원발급기가 ${s.count.toLocaleString("ko-KR")}곳 있습니다. 이 가운데 24시간 운영이 ${s.is24}곳, 주말·공휴일에도 여는 기기가 ${s.weekend}곳, 평일 밤 9시 이후까지 운영하는 기기가 ${s.night}곳입니다. 가족관계증명서를 발급할 수 있는 기기는 ${s.fam}곳, 등기사항증명서(부동산등기부등본)까지 발급되는 기기는 ${s.reg}곳입니다.`;
}

const REGION_TIP: Record<string, string> = {
  서울: "서울은 25개 자치구의 구청·동주민센터와 지하철역, 대형병원 로비에 발급기가 고르게 퍼져 있어 걸어서 닿는 기기도 많습니다. 다만 역·병원에 설치된 기기는 가족관계증명서가 되지 않는 경우가 있으니, 가족관계 서류가 필요하면 구청·주민센터 설치 기기를 먼저 보세요.",
  부산: "부산은 구청·주민센터와 시청, 일부 지하철역에 발급기가 있습니다. 해운대·서면 같은 중심가와 외곽 읍·면의 운영시간 차이가 크니 늦은 시간에는 24시간 기기를 확인하는 편이 안전합니다.",
  대구: "대구는 구청과 동 행정복지센터를 중심으로 발급기가 배치되어 있고, 시청·대학병원 로비처럼 24시간 여는 기기도 있습니다.",
  인천: "인천은 2026년 행정구역 개편으로 서해구·검단구·영종구·제물포구 주소가 함께 쓰이고 있습니다. 주소가 바뀐 지역이라면 같은 기관의 새 주소로 검색해도 결과가 같습니다.",
  대전: "대전은 시청과 5개 구청, 동 행정복지센터에 발급기가 모여 있습니다. 시청·구청 로비 기기는 24시간 운영이 많습니다.",
  울산: "울산은 시청·구청·군청과 읍·면·동 행정복지센터를 중심으로 발급기가 있습니다. 공단 야간 근무자를 위해 늦게까지 여는 기기가 일부 있습니다.",
  세종: "세종은 읍·면사무소와 동 복합커뮤니티센터, 정부청사에 발급기가 있습니다. 신도시 동 지역과 조치원읍권의 운영시간이 다르니 방문 전에 확인하세요.",
  경기: "경기는 시·군마다 발급기 수와 운영시간 차이가 큽니다. 같은 수원시라도 구청·주민센터 기기와 역·마트 기기의 발급 가능 서류가 다르니 서류 종류를 먼저 정하고 찾는 편이 빠릅니다.",
  강원: "강원은 시 지역은 늦은 시간까지 여는 기기가 있지만, 군·면 지역은 평일 낮에만 운영하는 곳이 많습니다. 산간 지역은 겨울철 도로 사정도 함께 살펴보세요.",
  충북: "충북은 청주에 발급기가 가장 많이 몰려 있고, 충주·제천·음성 등은 시청·읍면사무소 기기 위주로 운영됩니다.",
  충남: "충남은 천안·아산·서산 등 시 지역에 발급기가 많고, 군 지역은 읍·면사무소 한두 곳에 모여 있는 경우가 많습니다.",
  전북: "전북은 전주·익산·군산 등 시 지역을 중심으로 발급기가 배치되어 있습니다. 도청·시청 로비 기기는 주말에도 여는 곳이 있습니다.",
  전남광주: "광주광역시와 전라남도는 2026년 전남광주통합특별시로 묶여 원본 데이터에 함께 표시됩니다. 광주 도심(동구·서구·북구·광산구·남구)과 전남 시·군의 발급기를 한 화면에서 볼 수 있습니다.",
  경북: "경북은 포항·구미·경주·안동 등 시 지역에 발급기가 모여 있고, 군 지역은 군청·읍면사무소 기기가 대부분입니다.",
  경남: "경남은 창원·김해·양산·진주 등 시 지역에 발급기가 집중되어 있습니다. 창원은 구별로 구청 기기가 따로 있습니다.",
  제주: "제주는 제주시와 서귀포시 두 곳에 발급기가 나뉘어 있습니다. 공항·항만 인근 기기는 이른 시간부터 늦게까지 여는 경우가 많습니다.",
};

export function regionIntro(region: Region, list: Kiosk[]): string[] {
  const s = groupStats(list);
  const ps: string[] = [statSentence(region.name, s)];
  const tip = REGION_TIP[region.name];
  if (tip) ps.push(tip);

  const all24 = list.filter((k) => k.is24);
  if (all24.length) {
    ps.push(
      `24시간 운영 기기 ${s.is24}곳 중에서는 ${names(all24)} 등이 시·군·구 페이지에서 바로 확인할 수 있습니다. 급하게 서류가 필요할 때는 24시간 운영과 발급 가능 서류를 함께 보고 고르세요.`
    );
  } else {
    ps.push("이 지역에는 24시간 운영으로 등록된 기기가 없습니다. 늦은 시간에는 인접한 시·도의 24시간 기기를 확인하세요.");
  }
  ps.push(
    "무인민원발급기는 본인 확인이 필요한 서류(주민등록등·초본, 가족관계증명서 등)를 뗄 때 지문 인식이나 모바일 신분증이 필요합니다. 기기마다 발급되는 서류가 다르므로, 아래 목록에서 ‘가족관계증명서’나 ‘등기사항증명서’ 표시를 먼저 확인하는 것이 빠릅니다."
  );
  return ps;
}

export function sigunguIntro(region: Region, sigungu: Sigungu, list: Kiosk[]): string[] {
  const s = groupStats(list);
  const ps: string[] = [statSentence(`${region.name} ${sigungu.name}`, s)];
  const all24 = list.filter((k) => k.is24);
  const weekend = list.filter((k) => k.weekend).slice(0, 3);
  if (all24.length) {
    ps.push(
      `24시간 운영 기기는 ${names(all24, 4)} 등 ${all24.length}곳입니다. 시각과 상관없이 서류를 뗄 수 있지만, 기기 점검 시간에는 잠시 멈출 수 있습니다.`
    );
  } else {
    ps.push("이 지역에는 24시간 운영 기기가 없습니다. 평일 운영시간과 주말 운영 여부를 아래에서 확인하세요.");
  }
  if (weekend.length) {
    ps.push(
      `주말·공휴일에 여는 기기로는 ${names(weekend)} 등이 있습니다. 주말에는 평일보다 짧게 운영하는 기기가 많으니 시간을 먼저 보세요.`
    );
  }
  if (s.fam === 0) {
    ps.push("가족관계증명서 발급이 가능한 기기가 이 지역에는 없습니다. 가까운 구청·시청이나 다른 시·군·구 기기를 확인하세요.");
  } else if (s.fam < s.count) {
    ps.push(`가족관계증명서는 ${s.count}곳 중 ${s.fam}곳에서만 발급됩니다. 가족관계 서류가 필요하면 목록의 ‘가족관계’ 표시를 확인하세요.`);
  }
  ps.push("아래 목록은 24시간·주말 운영 순으로 정렬했습니다. 각 기기의 주소와 운영시간, 발급 가능 서류를 한눈에 볼 수 있습니다.");
  return ps;
}

export function kioskIntro(k: Kiosk): string {
  const parts: string[] = [];
  parts.push(
    `${k.name}${josa(k.name, "은", "는")} ${k.sido} ${k.sigungu}에 있는 무인민원발급기입니다. 주소는 ${k.address}${
      k.detail ? ` (${k.detail})` : ""
    }이고, 관리기관은 ${k.org}입니다.`
  );
  const pair = hoursPair(k);
  parts.push(
    `운영시간은 평일 ${pair.weekday === "운영 안 함" ? "운영하지 않음" : pair.weekday}, 주말·공휴일 ${
      pair.weekend === "운영 안 함" ? "운영하지 않음" : pair.weekend
    }입니다.`
  );
  if (k.is24) parts.push("24시간 운영 기기로, 평일·주말 구분 없이 언제든 서류를 발급받을 수 있습니다.");
  else if (k.holiday) parts.push("주말과 공휴일에도 문을 여는 기기라 토요일·일요일에 서류를 뗄 수 있습니다.");
  else parts.push("주말·공휴일에는 운영하지 않으므로 평일 시간에 방문해야 합니다.");
  if (k.fam) parts.push("가족관계증명서(폐쇄증명 포함)를 발급할 수 있습니다.");
  else parts.push("가족관계증명서는 이 기기에서 발급되지 않으니, 가족관계 서류가 필요하면 다른 기기를 찾으세요.");
  if (k.reg) parts.push("등기사항증명서(부동산등기부등본)도 발급됩니다. 수수료는 현금만 받는 기기가 많으니 소액권을 챙기세요.");
  if (k.note) parts.push(`원본에 적힌 운영 참고사항은 “${k.note}”입니다.`);
  return parts.join(" ");
}

export function regionFaq(region: Region, list: Kiosk[]): Faq[] {
  const s = groupStats(list);
  const all24 = list.filter((k) => k.is24).slice(0, 3);
  const faqs: Faq[] = [
    {
      q: `${region.name}에는 무인민원발급기가 몇 곳 있나요?`,
      a: `2026년 12월 2일 기준 ${region.name}에 ${s.count.toLocaleString("ko-KR")}곳이 있습니다. 24시간 운영 ${s.is24}곳, 주말·공휴일 운영 ${s.weekend}곳, 가족관계증명서 발급 가능 ${s.fam}곳입니다. 시·군·구 ${region.sigungu.length}곳에 나뉘어 있습니다.`,
    },
    {
      q: `${region.name}에서 밤이나 새벽에 서류를 뗄 수 있나요?`,
      a: all24.length
        ? `네. 24시간 운영 기기로 ${all24.map((k) => `${k.name}(${k.sigungu})`).join(", ")} 등이 있습니다. 다만 기기 점검·고장으로 잠시 멈출 수 있으니 도착 전에 관리기관에 확인하면 좋습니다.`
        : `이 지역에는 24시간 운영 기기가 없습니다. 평일 운영시간을 확인하거나 인접 지역의 24시간 기기를 이용하세요.`,
    },
    {
      q: "가족관계증명서나 등기사항증명서도 뗄 수 있나요?",
      a: `기기마다 다릅니다. ${region.name}에서는 가족관계증명서 발급 가능 ${s.fam}곳, 등기사항증명서 발급 가능 ${s.reg}곳입니다. 목록의 표시를 확인하고 방문하세요.`,
    },
  ];
  return faqs;
}

export function sigunguFaq(region: Region, sigungu: Sigungu, list: Kiosk[]): Faq[] {
  const s = groupStats(list);
  const famList = list.filter((k) => k.fam);
  return [
    {
      q: `${sigungu.name}에 무인민원발급기가 몇 곳 있나요?`,
      a: `${region.name} ${sigungu.name}에 ${s.count}곳이 있습니다. 24시간 운영 ${s.is24}곳, 주말·공휴일 운영 ${s.weekend}곳입니다.`,
    },
    {
      q: `${sigungu.name}에서 가족관계증명서를 뗄 수 있는 곳은 어디인가요?`,
      a: famList.length
        ? `${names(famList, 4)} 등 ${famList.length}곳입니다. 가족관계증명서는 지문 인식으로만 본인 확인이 되고, 모바일 신분증으로는 발급되지 않는 경우가 많습니다.`
        : `${sigungu.name}에는 가족관계증명서 발급이 가능한 기기가 없습니다. 가까운 구청·시청이나 다른 시·군·구 기기를 확인하세요.`,
    },
    {
      q: `${sigungu.name}에서 주말에 서류를 뗄 수 있나요?`,
      a: s.weekend
        ? `주말·공휴일에도 운영하는 기기가 ${s.weekend}곳 있습니다. 다만 주말 운영시간은 평일보다 짧은 경우가 많으니 목록의 시간을 확인하세요.`
        : `${sigungu.name}에는 주말·공휴일 운영 기기가 없습니다. 평일 운영시간을 확인하거나 다른 지역 기기를 이용하세요.`,
    },
  ];
}

export function kioskFaq(k: Kiosk, nearby: Kiosk[]): Faq[] {
  const pair = hoursPair(k);
  const faqs: Faq[] = [
    {
      q: `${k.name} 무인민원발급기 운영시간은?`,
      a: `평일 ${pair.weekday === "운영 안 함" ? "운영하지 않음" : pair.weekday}, 주말·공휴일 ${
        pair.weekend === "운영 안 함" ? "운영하지 않음" : pair.weekend
      }입니다. 원본 데이터 기준이며, 기기 사정으로 달라질 수 있습니다.`,
    },
    {
      q: `${k.name}에서 가족관계증명서를 뗄 수 있나요?`,
      a: k.fam
        ? "네. 이 기기는 가족관계증명서(폐쇄증명 포함) 발급이 가능한 것으로 등록되어 있습니다. 지문 인식 또는 일부 기기의 모바일 신분증으로 본인 확인이 필요합니다."
        : "이 기기는 가족관계증명서 발급이 불가능한 것으로 등록되어 있습니다. 가까운 구청·시청 기기나 다른 발급기를 찾아보세요.",
    },
    {
      q: "등기사항증명서(등기부등본)도 발급되나요?",
      a: k.reg
        ? "네. 등기사항증명서 발급이 가능한 기기입니다. 본인 확인이 필요 없는 서류이며, 수수료는 1,000원이고 카드 결제가 되지 않는 기기가 많으니 현금을 준비하세요."
        : "이 기기에서는 등기사항증명서 발급이 어렵습니다. 등기사항증명서 발급이 가능한 다른 기기를 찾아보세요.",
    },
    {
      q: "가까운 다른 발급기는 어디에 있나요?",
      a: nearby.length
        ? `${nearby.map((n) => `${n.name}(${spanText(n.weekday)})`).join(", ")} 등이 있습니다. 같은 시·군·구 안에서 24시간·주말 운영 순으로 골랐습니다.`
        : "같은 시·군·구에 다른 발급기 정보가 없습니다. 시·도 페이지에서 확인하세요.",
    },
  ];
  if (k.detail) {
    faqs.push({
      q: "기기 위치를 정확히 어떻게 찾나요?",
      a: `주소는 ${k.address}${k.detail ? `, 상세 위치는 ${k.detail}` : ""}입니다. 원본 데이터에 좌표가 없어 지도는 주소 검색으로 연결됩니다. 건물 안에서 위치를 찾기 어려우면 관리기관(${k.org})에 문의하세요.`,
    });
  }
  return faqs;
}

/** 기기별 발급 가능 서류 상위 목록 (원본 발급제증명 자료의 부분 커버리지) */
export function docHighlights(k: Kiosk, max = 12): string[] {
  if (!k.docs.length) return [];
  const priority = [
    "주민등록표(등본)",
    "주민등록표(초본)",
    "가족관계증명서",
    "기본증명서",
    "혼인관계증명서",
    "토지(임야)대장",
    "건축물대장",
    "개별공시지가확인서",
    "사업자등록증명",
    "납세증명서(국세완납증명)",
    "지방세납세증명",
    "소득금액증명",
  ];
  const picked = priority.filter((name) => k.docs.includes(name));
  const rest = k.docs.filter((name) => !picked.includes(name));
  return [...picked, ...rest].slice(0, max);
}

export { hhmm };
