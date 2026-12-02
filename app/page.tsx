import Link from "next/link";
import type { Metadata } from "next";
import { detailKiosks, meta, regions } from "@/lib/data";
import { hoursPair, kioskCompactHours } from "@/lib/hours";
import { SITE } from "@/lib/site";
import SearchWidget from "@/components/SearchWidget";
import Faq, { faqJsonLd } from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import AdSlot from "@/components/AdSlot";
import LiveStatus from "@/components/LiveStatus";
import { DATA_NOTE, SOURCE_NOTE, type Faq as FaqItem } from "@/lib/text";

export const metadata: Metadata = {
  title: SITE.title,
  description: SITE.description,
  alternates: { canonical: "/" },
};

const HOME_FAQ: FaqItem[] = [
  {
    q: "무인민원발급기에서는 어떤 서류를 뗄 수 있나요?",
    a: "주민등록등·초본, 가족관계·기본·혼인관계·입양관계증명서(폐쇄증명 포함), 제적등·초본, 토지(임야)대장, 건축물대장, 개별공시지가확인서, 토지이용계획확인서, 지방세 세목별 과세증명, 부동산 등기사항증명서(등기부등본), 각종 국세·건강보험 증명 등이 발급됩니다. 다만 기기마다 발급되는 서류가 달라서, 이 사이트는 기기별 ‘가족관계’·‘등기부등본’ 표시를 함께 보여 줍니다.",
  },
  {
    q: "주말이나 공휴일에도 문을 여나요?",
    a: `전국 ${meta.total.toLocaleString("ko-KR")}곳 중 ${meta.weekend.toLocaleString("ko-KR")}곳이 주말·공휴일 운영시간을 등록하고 있습니다. 다만 주말에는 평일보다 운영시간이 짧은 기기가 많고, 주민센터 안에 있는 기기는 건물 출입문이 잠겨 이용할 수 없는 경우도 있습니다. 24시간 운영 기기(${meta.is24.toLocaleString("ko-KR")}곳)를 우선 확인하세요.`,
  },
  {
    q: "밤이나 새벽에도 서류를 뗄 수 있나요?",
    a: `평일 기준 24시간 운영으로 등록된 기기가 전국 ${meta.is24.toLocaleString("ko-KR")}곳 있습니다. 주로 시청·구청·주민센터 로비, 지하철역, 공공기관 청사에 설치된 기기입니다. ‘지금 이용 가능’ 필터를 켜면 현재 시각에 실제로 열려 있는 기기만 남습니다.`,
  },
  {
    q: "가족관계증명서는 아무 발급기에서나 되나요?",
    a: `아닙니다. 이 사이트에 수록된 ${meta.total.toLocaleString("ko-KR")}곳 중 가족관계증명서 발급이 가능한 곳은 ${meta.fam.toLocaleString(
      "ko-KR"
    )}곳입니다. 역·병원·마트에 설치된 기기는 가족관계 서류가 되지 않는 경우가 많습니다. 가족관계증명서는 지문 인식으로만 본인 확인이 되고(모바일 신분증 불가), 본인 것만 발급됩니다.`,
  },
  {
    q: "본인 확인은 어떻게 하나요?",
    a: "주민등록등·초본과 가족관계등록부 서류는 주민등록증을 만들 때 등록한 지문으로 본인을 확인합니다. 최근 기기는 모바일 신분증(모바일 주민등록증·운전면허증 등)으로도 확인할 수 있지만, 가족관계증명서는 지문만 가능합니다. 등기사항증명서·토지대장·건축물대장은 본인 확인 없이 소재지 정보만으로 발급됩니다.",
  },
  {
    q: "수수료는 얼마인가요?",
    a: "무인민원발급기는 창구보다 수수료가 낮게 정해져 있습니다. 주민등록등·초본은 200원(창구 400원), 가족관계·기본·혼인관계증명서는 500원(창구 1,000원), 등기사항증명서는 1,000원 수준이고, 지자체 조례로 무료로 운영하는 곳도 늘고 있습니다. 등기사항증명서는 카드 결제가 되지 않는 기기가 많아 현금을 준비하는 편이 안전합니다.",
  },
];

export default function HomePage() {
  const allDay = detailKiosks.filter((k) => k.is24).slice(0, 8);
  const topRegions = [...regions].sort((a, b) => b.is24 - a.is24).slice(0, 4);

  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: SITE.name,
            url: SITE.url,
            description: SITE.description,
            inLanguage: "ko-KR",
            publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
          },
          faqJsonLd(HOME_FAQ),
        ]}
      />

      <section className="bg-deep-900 pb-8 pt-10 text-white sm:pt-14">
        <div className="wrap">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[12px] font-semibold text-gold-200">
            공공데이터 기반 · {meta.sourceDate} 기준 발급기 {meta.total.toLocaleString("ko-KR")}곳
          </p>
          <h1 className="mt-4 text-[28px] font-extrabold leading-[1.3] tracking-tight sm:text-[40px]">
            주말·야간에 등본·가족관계증명서,
            <br />
            <span className="text-gold-200">지금 뗄 수 있는 발급기</span>를 찾으세요
          </h1>
          <p className="mt-3 max-w-2xl text-[14.5px] leading-relaxed text-white/75 sm:text-[16px]">
            전국 무인민원발급기 {meta.total.toLocaleString("ko-KR")}곳의 운영시간과 발급 가능 서류를 한눈에. 24시간 운영{" "}
            {meta.is24.toLocaleString("ko-KR")}곳, 주말·공휴일 운영 {meta.weekend.toLocaleString("ko-KR")}곳, 가족관계증명서
            발급 가능 {meta.fam.toLocaleString("ko-KR")}곳을 현재 시각 기준으로 확인할 수 있습니다.
          </p>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-white/80">
            <span>
              24시간 <strong className="text-[17px] text-white">{meta.is24.toLocaleString("ko-KR")}</strong>곳
            </span>
            <span>
              주말·공휴일 <strong className="text-[17px] text-white">{meta.weekend.toLocaleString("ko-KR")}</strong>곳
            </span>
            <span>
              가족관계증명서 <strong className="text-[17px] text-white">{meta.fam.toLocaleString("ko-KR")}</strong>곳
            </span>
            <span>
              <strong className="text-[17px] text-white">{meta.sidoCount}</strong>개 시·도 {meta.sigunguCount}개 시·군·구
            </span>
          </div>
        </div>
      </section>

      <div className="wrap -mt-4">
        <SearchWidget regions={regions.map((r) => ({ name: r.name, slug: r.slug, count: r.count, is24: r.is24 }))} />
      </div>

      <div className="wrap mt-10 space-y-14">
        <AdSlot slot="home-top" />

        <section id="regions" aria-labelledby="regions-heading">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 id="regions-heading" className="text-[22px] font-extrabold text-deep-900">
                시·도별 무인민원발급기
              </h2>
              <p className="mt-1 text-[14px] text-ink-500">우리 지역을 선택하면 시·군·구별 발급기와 운영시간을 볼 수 있습니다.</p>
            </div>
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {regions.map((r) => (
              <li key={r.slug}>
                <Link
                  href={`/region/${r.slug}`}
                  className="card flex h-full flex-col justify-between p-4 transition hover:-translate-y-0.5 hover:border-gold-200 hover:shadow-sm"
                >
                  <span className="text-[16px] font-extrabold text-deep-900">{r.name}</span>
                  <span className="mt-1 text-[12.5px] text-ink-500">
                    발급기 {r.count.toLocaleString("ko-KR")}곳 · 24시간 {r.is24}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="how-heading">
          <h2 id="how-heading" className="text-[22px] font-extrabold text-deep-900">
            발급기, 이렇게 찾으세요
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {[
              {
                t: "① 서류부터 정하기",
                d: "가족관계증명서·등기부등본은 발급되는 기기가 따로 있습니다. 필터에서 서류를 먼저 고르면 헛걸음이 줄어듭니다.",
              },
              {
                t: "② 운영시간 보기",
                d: "‘24시간’ 또는 ‘주말·공휴일’ 필터를 켜면 지금 내 시간에 맞는 기기만 남습니다. 주말 운영은 평일보다 짧은 경우가 많습니다.",
              },
              {
                t: "③ 지도로 확인",
                d: "원본 데이터에 좌표가 없어 지도는 주소 검색으로 연결됩니다. 건물 안 위치(층·출입구)는 상세 위치 문구를 확인하세요.",
              },
            ].map((c) => (
              <div key={c.t} className="card p-5">
                <p className="text-[16px] font-extrabold text-deep-900">{c.t}</p>
                <p className="mt-1.5 text-[14px] leading-relaxed text-ink-700">{c.d}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="all-day-heading">
          <h2 id="all-day-heading" className="text-[22px] font-extrabold text-deep-900">
            24시간 운영 발급기
          </h2>
          <p className="mt-1 text-[14px] text-ink-500">
            시각과 상관없이 서류를 뗄 수 있는 기기입니다. 기기 점검 시간에는 잠시 멈출 수 있습니다.
          </p>
          <ul className="mt-4 divide-y divide-ink-100 overflow-hidden rounded-2xl border border-ink-100 bg-white">
            {allDay.map((k) => {
              const pair = hoursPair(k);
              return (
                <li key={k.slug} className="flex items-center gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <Link href={`/kiosk/${k.slug}`} className="block truncate text-[15px] font-bold text-deep-900 hover:underline">
                      {k.name}
                    </Link>
                    <p className="truncate text-[12.5px] text-ink-500">
                      {k.sido} {k.sigungu} · 평일 {pair.weekday} · 주말 {pair.weekend}
                    </p>
                  </div>
                  <LiveStatus schedule={kioskCompactHours(k)} size="sm" className="shrink-0" />
                </li>
              );
            })}
          </ul>
          <p className="mt-2 text-[12px] text-ink-500">
            ※ 24시간 발급기가 많은 지역은 {topRegions.map((r) => `${r.name} ${r.is24}곳`).join(", ")} 순입니다.
          </p>
        </section>

        <AdSlot slot="home-mid" />

        <section className="card overflow-hidden bg-gradient-to-br from-deep-900 to-deep-800 p-6 text-white sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-[20px] font-extrabold">처음 이용하시나요?</h2>
              <p className="mt-1.5 max-w-xl text-[14px] leading-relaxed text-white/75">
                주말·야간에 발급기 찾는 법, 지문 인식이 안 될 때, 서류별 수수료와 발급기 차이를 4편의 가이드로 정리했습니다.
              </p>
            </div>
            <Link href="/guide" className="btn-primary shrink-0 !bg-white !text-deep-900">
              이용 가이드 보기
            </Link>
          </div>
        </section>

        <Faq items={HOME_FAQ} />

        <section className="rounded-2xl bg-ink-100/60 p-5 text-[13px] leading-relaxed text-ink-500">
          <h2 className="text-[15px] font-bold text-deep-900">데이터 안내</h2>
          <p className="mt-1.5">{DATA_NOTE}</p>
          <p className="mt-1.5">{SOURCE_NOTE}</p>
          <p className="mt-1.5">
            출처: {SITE.sourceName} (기준일 {meta.sourceDate}). 본 사이트는 공공데이터를 정리해 제공하는 정보 서비스이며
            행정기관이 아닙니다.
          </p>
        </section>
      </div>
    </>
  );
}
