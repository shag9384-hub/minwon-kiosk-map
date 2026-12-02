export const SITE = {
  name: "민원발급기찾기",
  title: "무인민원발급기 찾기 — 전국 24시간·주말·공휴일 발급기 위치와 운영시간",
  description:
    "전국 무인민원발급기 5,811곳을 시·도·시·군·구별로 정리했습니다. 24시간 운영 2,090곳, 주말·공휴일 운영 3,915곳, 가족관계증명서 발급 가능 4,818곳을 지금 이용 가능한지까지 확인해 찾아보세요.",
  url: process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://minwon.gonggongmap.com",
  // 구글 애드센스 게시자 ID — 환경변수를 따로 설정하지 않아도 계정 기본값을 쓴다.
  adsenseId: process.env.NEXT_PUBLIC_ADSENSE_ID || "ca-pub-6276301031742679",
  // 광고 단위(AdSlot)는 실제 광고 슬롯 ID를 넣을 때까지 렌더링하지 않는다.
  adsenseUnitClient: process.env.NEXT_PUBLIC_ADSENSE_UNIT_CLIENT || "",
  repo: "https://github.com/shag9384-hub/minwon-kiosk-map",
  issues: "https://github.com/shag9384-hub/minwon-kiosk-map/issues",
  contactEmail: "shag9384@gmail.com",
  sourceName: "행정안전부 전국무인민원발급정보표준데이터",
  sourceUrl: "https://www.data.go.kr/data/15012893/standard.do",
  govKioskUrl: "https://www.gov.kr/new_info/customer/AA090_CM010_No_man_popup.jsp",
  hub: {
    name: "공공맵",
    url: "https://gonggongmap.com",
    note: "공공데이터로 만든 생활 지도 모음",
  },
  siblings: [
    { name: "달빛찾기", desc: "달빛어린이병원 야간·휴일 소아 진료", url: "https://dalbit.gonggongmap.com" },
    { name: "무료주차찾기", desc: "전국 무료 공영주차장", url: "https://parking.gonggongmap.com" },
    { name: "약국찾기", desc: "심야·공휴일 여는 약국", url: "https://pharmacy.gonggongmap.com" },
  ],
} as const;

export function absUrl(path = "/"): string {
  return SITE.url + (path.startsWith("/") ? path : "/" + path);
}

export function naverMapUrl(name: string, address: string): string {
  return `https://map.naver.com/p/search/${encodeURIComponent(`${address} ${name}`)}`;
}

export function kakaoMapUrl(name: string, address: string): string {
  return `https://map.kakao.com/link/search/${encodeURIComponent(`${address} ${name}`)}`;
}
