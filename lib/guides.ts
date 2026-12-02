export type GuideMeta = {
  slug: string;
  title: string;
  navTitle: string;
  description: string;
  lead: string;
  updated: string;
  minutes: number;
};

export const GUIDES: GuideMeta[] = [
  {
    slug: "weekend-night",
    title: "주말·야간에 등본·가족관계증명서 떼는 법",
    navTitle: "주말·야간에 등본·가족관계증명서",
    description:
      "토요일·일요일·공휴일이나 밤에 주민등록등본, 가족관계증명서를 발급받는 방법을 정리했습니다. 24시간 무인민원발급기 찾는 법, 건물 출입문 주의점, 정부24·전자가족관계등록시스템 같은 온라인 대안을 함께 안내합니다.",
    lead: "주말 아침에 서류가 급히 필요할 때, 발급기 문이 닫혀 있으면 하루를 잃습니다. 되는 곳과 안 되는 곳을 미리 구분해 두면 헛걸음이 없습니다.",
    updated: "2026-12-02",
    minutes: 5,
  },
  {
    slug: "fingerprint",
    title: "무인민원발급기 지문인식이 안 될 때 대처법",
    navTitle: "지문인식 안 될 때",
    description:
      "무인민원발급기에서 지문 인식이 계속 실패할 때 시도할 수 있는 방법(입김·손 닦기·각도·손가락 확인), 모바일 신분증 사용 조건, 주민센터 지문 재등록 절차와 준비물을 정리했습니다.",
    lead: "주민등록등본과 가족관계증명서는 지문으로 본인을 확인합니다. 손끝이 건조하거나 지문이 닳았을 때 빠르게 빠져나오는 순서를 정리했습니다.",
    updated: "2026-12-02",
    minutes: 4,
  },
  {
    slug: "documents-fees",
    title: "발급기별 가능 서류와 수수료 차이",
    navTitle: "가능 서류·수수료",
    description:
      "무인민원발급기에서 발급되는 서류 목록과 창구·무인 수수료 차이를 표로 정리했습니다. 가족관계증명서가 안 되는 기기, 등기사항증명서 현금 결제, 지자체 무료 발급 안내를 확인하세요.",
    lead: "같은 동네 발급기라도 뽑을 수 있는 서류가 다릅니다. 역·병원 기기에서 가족관계증명서가 안 되는 이유와, 서류별 수수료를 표로 정리했습니다.",
    updated: "2026-12-02",
    minutes: 5,
  },
  {
    slug: "first-use",
    title: "무인민원발급기 처음 이용하기 — 준비물과 순서",
    navTitle: "처음 이용하는 법",
    description:
      "무인민원발급기를 처음 쓰는 사람을 위한 안내입니다. 준비물(주민등록번호·지문·현금), 화면 조작 순서, 대리 발급이 안 되는 서류, 발급기에서 뗄 수 없는 서류를 정리했습니다.",
    lead: "발급기 앞에서 화면만 보고 멈추지 않도록, 준비물부터 출력까지 순서대로 정리했습니다.",
    updated: "2026-12-02",
    minutes: 4,
  },
];

export function getGuide(slug: string): GuideMeta | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
