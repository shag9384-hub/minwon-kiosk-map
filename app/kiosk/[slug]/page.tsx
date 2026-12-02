import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { detailKiosks, getKiosk, kiosksInSigungu, nearbyKiosks } from "@/lib/data";
import { hoursPair, kioskCompactHours } from "@/lib/hours";
import { absUrl, kakaoMapUrl, naverMapUrl, SITE } from "@/lib/site";
import { DATA_NOTE, SOURCE_NOTE, docHighlights, kioskFaq, kioskIntro } from "@/lib/text";
import { kioskJsonLd } from "@/lib/seo";
import Breadcrumb, { breadcrumbJsonLd } from "@/components/Breadcrumb";
import HoursTable from "@/components/HoursTable";
import LiveStatus from "@/components/LiveStatus";
import Faq, { faqJsonLd } from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import AdSlot from "@/components/AdSlot";

export const dynamicParams = false;

// 빌드 검수용: SSG_LIMIT 을 지정하면 앞쪽 일부만 생성합니다(배포 시에는 지정하지 않음).
export function generateStaticParams() {
  const limit = Number(process.env.SSG_LIMIT || 0);
  const list = limit > 0 ? detailKiosks.slice(0, limit) : detailKiosks;
  return list.map((k) => ({ slug: k.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const k = getKiosk(slug);
  if (!k) return {};
  const tag = [k.is24 ? "24시간 운영" : null, k.weekend ? "주말·공휴일 운영" : null, k.fam ? "가족관계증명서" : null]
    .filter(Boolean)
    .join(" · ");
  const pair = hoursPair(k);
  const title = `${k.name} 무인민원발급기 (${k.sido} ${k.sigungu})${tag ? ` — ${tag}` : ""}`;
  const description = `${k.address}${k.detail ? ` ${k.detail}` : ""}에 있는 무인민원발급기. 평일 ${pair.weekday}, 주말·공휴일 ${pair.weekend}. ${
    tag ? `${tag}. ` : ""
  }발급 가능 서류와 관리기관 정보를 확인하세요.`;
  return {
    title,
    description,
    alternates: { canonical: `/kiosk/${k.slug}` },
    openGraph: { title, description, url: absUrl(`/kiosk/${k.slug}`), type: "article" },
  };
}

export default async function KioskPage({ params }: Props) {
  const { slug } = await params;
  const k = getKiosk(slug);
  if (!k) notFound();
  const nearby = nearbyKiosks(k, 5);
  const faqs = kioskFaq(k, nearby);
  const sigunguCount = kiosksInSigungu(k.sidoSlug, k.sigunguSlug).length;
  const docs = docHighlights(k);
  const pair = hoursPair(k);

  const barrierList = [
    { key: "keypad", label: "시각장애인용 키패드" },
    { key: "voice", label: "음성 안내" },
    { key: "screen", label: "청각장애인용 화면 안내" },
    { key: "braille", label: "점자 라벨" },
    { key: "earphone", label: "이어폰 소켓" },
    { key: "tactile", label: "촉각(전자) 모니터" },
    { key: "zoom", label: "화면 확대" },
    { key: "wheelchair", label: "휠체어 사용자 조작" },
  ] as const;
  const barriers = barrierList.filter((b) => k.barrier[b.key]);

  return (
    <div className="wrap py-6 sm:py-8">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "홈", href: absUrl("/") },
            { name: k.sido, href: absUrl(`/region/${k.sidoSlug}`) },
            { name: k.sigungu, href: absUrl(`/region/${k.sidoSlug}/${k.sigunguSlug}`) },
            { name: `${k.name} 무인민원발급기`, href: absUrl(`/kiosk/${k.slug}`) },
          ]),
          kioskJsonLd(k),
          faqJsonLd(faqs),
        ]}
      />

      <Breadcrumb
        items={[
          { name: "홈", href: "/" },
          { name: k.sido, href: `/region/${k.sidoSlug}` },
          { name: k.sigungu, href: `/region/${k.sidoSlug}/${k.sigunguSlug}` },
          { name: k.name },
        ]}
      />

      <header className="mt-3">
        <div className="flex flex-wrap items-center gap-2">
          {k.is24 && <span className="chip bg-deep-900 text-gold-200">24시간 운영</span>}
          {k.weekend && <span className="chip bg-gold-50 text-gold-700 ring-1 ring-gold-200">주말·공휴일 운영</span>}
          {k.fam && <span className="chip bg-white text-deep-800 ring-1 ring-deep-100">가족관계증명서</span>}
          {k.reg && <span className="chip bg-white text-ink-700 ring-1 ring-ink-100">등기부등본</span>}
          <LiveStatus schedule={kioskCompactHours(k)} className="ml-auto" />
        </div>
        <h1 className="mt-2.5 text-[26px] font-extrabold leading-tight text-deep-900 sm:text-[34px]">
          {k.name} 무인민원발급기
        </h1>
        <p className="mt-1.5 text-[14.5px] text-ink-500">
          {k.address}
          {k.detail ? ` · ${k.detail}` : ""}
        </p>
        <p className="mt-1 text-[13px] text-ink-500">
          관리기관 {k.org} · 설치 위치 유형 {k.place || "미등록"}
        </p>
      </header>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        <a
          href={naverMapUrl(k.name, k.address)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary col-span-2 w-full sm:col-span-1"
          aria-label={`${k.name} 네이버지도에서 찾기`}
        >
          네이버지도에서 찾기
        </a>
        <a href={kakaoMapUrl(k.name, k.address)} target="_blank" rel="noopener noreferrer" className="btn-ghost w-full">
          카카오맵으로 보기
        </a>
        {k.homepage ? (
          <a
            href={k.homepage}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost w-full"
            aria-label={`${k.org} 누리집`}
          >
            기관 누리집
          </a>
        ) : (
          <span className="btn-ghost w-full cursor-default opacity-60">기관 누리집 없음</span>
        )}
      </div>

      <section className="mt-6 rounded-2xl bg-white p-4 text-[14.5px] leading-[1.85] text-ink-700 ring-1 ring-ink-100 sm:p-5">
        <p>{kioskIntro(k)}</p>
      </section>

      <section className="mt-8" aria-labelledby="hours-heading">
        <h2 id="hours-heading" className="text-[20px] font-extrabold text-deep-900">
          운영시간
        </h2>
        <p className="mt-1 text-[13.5px] text-ink-500">
          원본 데이터의 ‘평일 운영시간’과 ‘공휴일 운영시간’ 값을 그대로 보여 줍니다. 공휴일 칸은 토요일·일요일·공휴일에
          같은 시간표가 적용된다는 뜻으로 안내되고 있습니다.
        </p>
        <div className="mt-3">
          <HoursTable k={k} />
        </div>
        <p className="mt-2 text-[12.5px] leading-relaxed text-ink-500">
          주민센터·관공서 건물 안에 있는 기기는 건물 출입문이 닫히면 이용할 수 없습니다. 24시간 운영으로 표시된 기기도
          건물 사정에 따라 달라질 수 있으니, 늦은 시간에는 관리기관({k.org})에 확인하는 편이 안전합니다.
        </p>
      </section>

      <AdSlot slot="kiosk-top" />

      <section className="mt-8 grid gap-3 sm:grid-cols-2">
        <div className="card p-4">
          <h2 className="text-[16px] font-extrabold text-deep-900">한눈에 보기</h2>
          <dl className="mt-2 space-y-1.5 text-[14px]">
            <div className="flex gap-2">
              <dt className="w-[76px] shrink-0 text-ink-500">평일</dt>
              <dd className="font-medium text-ink-900">{pair.weekday}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-[76px] shrink-0 text-ink-500">주말·공휴일</dt>
              <dd className="font-medium text-ink-900">{pair.weekend}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-[76px] shrink-0 text-ink-500">가족관계</dt>
              <dd className="font-medium text-ink-900">{k.fam ? "발급 가능" : "발급 불가"}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-[76px] shrink-0 text-ink-500">등기부등본</dt>
              <dd className="font-medium text-ink-900">{k.reg ? "발급 가능" : "발급 불가"}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-[76px] shrink-0 text-ink-500">지역</dt>
              <dd className="font-medium text-ink-900">
                {k.sido} {k.sigungu} · 이 지역 발급기 {sigunguCount}곳
              </dd>
            </div>
            <div className="flex gap-2">
              <dt className="w-[76px] shrink-0 text-ink-500">정보 갱신</dt>
              <dd className="font-medium text-ink-900">{k.updated || "-"} (지자체 신고값)</dd>
            </div>
          </dl>
        </div>
        <div className="card p-4">
          <h2 className="text-[16px] font-extrabold text-deep-900">방문 전 체크리스트</h2>
          <ul className="mt-2 space-y-1.5 text-[14px] leading-relaxed text-ink-700">
            {[
              "주민등록증에 등록된 지문(보통 오른쪽 엄지)을 준비하세요.",
              "가족관계증명서는 지문으로만 본인 확인이 되고, 본인 것만 발급됩니다.",
              "등기사항증명서는 카드 결제가 되지 않는 기기가 많아 현금을 챙기세요.",
              "관공서 건물 안 기기는 건물 개방 시간에만 이용할 수 있습니다.",
            ].map((t) => (
              <li key={t} className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-500" aria-hidden="true" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {docs.length > 0 && (
        <section className="mt-8" aria-labelledby="docs-heading">
          <h2 id="docs-heading" className="text-[20px] font-extrabold text-deep-900">
            이 기기에서 발급되는 서류
          </h2>
          <p className="mt-1 text-[13.5px] text-ink-500">
            원본 발급제증명 자료에 등록된 민원 {k.docCount}종 중 자주 찾는 서류입니다. 실제 발급 가능 여부는 기기 화면에서
            확인하세요.
          </p>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {docs.map((d) => (
              <li key={d} className="chip border border-ink-100 bg-white px-2.5 py-1.5 text-[12.5px] text-ink-700">
                {d}
              </li>
            ))}
          </ul>
        </section>
      )}

      {barriers.length > 0 && (
        <section className="mt-8" aria-labelledby="barrier-heading">
          <h2 id="barrier-heading" className="text-[20px] font-extrabold text-deep-900">
            장애인 편의 기능
          </h2>
          <ul className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {barriers.map((b) => (
              <li key={b.key} className="card px-3 py-2.5 text-[13px] font-semibold text-deep-900">
                {b.label}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[12.5px] text-ink-500">지자체가 신고한 편의 기능 정보입니다. 기기 교체 시 달라질 수 있습니다.</p>
        </section>
      )}

      <section className="mt-8">
        <h2 className="text-[20px] font-extrabold text-deep-900">같은 지역 다른 발급기</h2>
        {nearby.length ? (
          <ul className="mt-3 divide-y divide-ink-100 overflow-hidden rounded-2xl border border-ink-100 bg-white">
            {nearby.map((n) => {
              const np = hoursPair(n);
              return (
                <li key={n.slug} className="flex items-center gap-3 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-[15px] font-bold text-deep-900">
                      {n.detail_page ? (
                        <Link href={`/kiosk/${n.slug}`} className="hover:underline">
                          {n.name}
                        </Link>
                      ) : (
                        n.name
                      )}
                    </h3>
                    <p className="truncate text-[12.5px] text-ink-500">
                      평일 {np.weekday} · 주말 {np.weekend}
                      {n.fam ? " · 가족관계 가능" : ""}
                    </p>
                    <p className="truncate text-[12px] text-ink-500">{n.address}</p>
                  </div>
                  <a
                    href={naverMapUrl(n.name, n.address)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 rounded-lg bg-gold-50 px-3 py-2 text-[12.5px] font-bold text-gold-700 ring-1 ring-gold-200"
                  >
                    지도
                  </a>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-2 text-[14px] text-ink-500">같은 시·군·구에 다른 발급기 정보가 없습니다.</p>
        )}
        <p className="mt-2 text-[12.5px] text-ink-500">
          <Link href={`/region/${k.sidoSlug}/${k.sigunguSlug}`} className="font-semibold text-deep-900 underline">
            {k.sigungu} 발급기 전체 목록
          </Link>
          에서 다른 기기도 확인할 수 있습니다.
        </p>
      </section>

      <AdSlot slot="kiosk-bottom" />

      <section className="mt-10">
        <Faq items={faqs} title={`${k.name} 무인민원발급기 자주 묻는 질문`} />
      </section>

      <div className="mt-8 rounded-xl bg-ink-100/60 p-4 text-[12px] leading-relaxed text-ink-500">
        <p>{DATA_NOTE}</p>
        <p className="mt-1.5">{SOURCE_NOTE}</p>
        <p className="mt-1.5">
          정보가 실제와 다르면{" "}
          <a href={SITE.issues} target="_blank" rel="noopener noreferrer" className="font-semibold text-deep-900 underline">
            여기로 제보
          </a>
          해 주세요. 출처: {SITE.sourceName}.
        </p>
      </div>
    </div>
  );
}
