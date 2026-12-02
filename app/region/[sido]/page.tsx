import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getRegion, groupStats, kiosksInSido, regions, sortByConvenience } from "@/lib/data";
import { absUrl } from "@/lib/site";
import { DATA_NOTE, regionFaq, regionIntro } from "@/lib/text";
import Breadcrumb, { breadcrumbJsonLd } from "@/components/Breadcrumb";
import KioskCard from "@/components/KioskCard";
import Faq, { faqJsonLd } from "@/components/Faq";
import JsonLd from "@/components/JsonLd";
import AdSlot from "@/components/AdSlot";
import RegionNav from "@/components/RegionNav";

export const dynamicParams = false;

export function generateStaticParams() {
  return regions.map((r) => ({ sido: r.slug }));
}

type Props = { params: Promise<{ sido: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { sido } = await params;
  const region = getRegion(sido);
  if (!region) return {};
  const title = `${region.name} 무인민원발급기 ${region.count.toLocaleString("ko-KR")}곳 — 24시간·주말 운영시간`;
  const description = `${region.name} 무인민원발급기 ${region.count.toLocaleString("ko-KR")}곳을 시·군·구별로 정리했습니다. 24시간 운영 ${
    region.is24
  }곳, 주말·공휴일 운영 ${region.weekend}곳, 가족관계증명서 발급 가능 ${region.fam}곳, 등기사항증명서 발급 가능 ${region.reg}곳.`;
  return {
    title,
    description,
    alternates: { canonical: `/region/${region.slug}` },
    openGraph: { title, description, url: absUrl(`/region/${region.slug}`), type: "article" },
  };
}

export default async function RegionPage({ params }: Props) {
  const { sido } = await params;
  const region = getRegion(sido);
  if (!region) notFound();
  const list = kiosksInSido(sido);
  const stats = groupStats(list);
  const intro = regionIntro(region, list);
  const faqs = regionFaq(region, list);
  const top = sortByConvenience(list)
    .filter((k) => k.is24 || k.weekend)
    .slice(0, 12);

  return (
    <div className="wrap py-6 sm:py-8">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "홈", href: absUrl("/") },
            { name: region.name, href: absUrl(`/region/${region.slug}`) },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: `${region.name} 무인민원발급기 목록`,
            url: absUrl(`/region/${region.slug}`),
            inLanguage: "ko-KR",
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: top.length,
              itemListElement: top.map((k, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: `${k.name} 무인민원발급기`,
                url: k.detail_page ? absUrl(`/kiosk/${k.slug}`) : absUrl(`/region/${region.slug}/${k.sigunguSlug}`),
              })),
            },
          },
          faqJsonLd(faqs),
        ]}
      />

      <Breadcrumb items={[{ name: "홈", href: "/" }, { name: "지역별 찾기", href: "/#regions" }, { name: region.name }]} />

      <header className="mt-3">
        <p className="text-[13px] font-bold text-gold-600">{region.fullName}</p>
        <h1 className="mt-1 text-[25px] font-extrabold leading-tight text-deep-900 sm:text-[34px]">
          {region.name} 무인민원발급기 {region.count.toLocaleString("ko-KR")}곳
          <span className="mt-1 block text-[15px] font-semibold text-ink-500 sm:text-[17px]">
            24시간·주말 운영 · 발급 가능 서류 · 위치
          </span>
        </h1>
      </header>

      <dl className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { k: "전체 발급기", v: `${region.count.toLocaleString("ko-KR")}곳` },
          { k: "24시간 운영", v: `${stats.is24}곳` },
          { k: "주말·공휴일", v: `${stats.weekend}곳` },
          { k: "가족관계증명서", v: `${stats.fam}곳` },
        ].map((s) => (
          <div key={s.k} className="card px-3 py-3 text-center">
            <dt className="text-[12px] text-ink-500">{s.k}</dt>
            <dd className="mt-0.5 text-[19px] font-extrabold text-deep-900">{s.v}</dd>
          </div>
        ))}
      </dl>

      <section className="mt-6 space-y-3 text-[15px] leading-[1.85] text-ink-700">
        {intro.map((p) => (
          <p key={p.slice(0, 24)}>{p}</p>
        ))}
      </section>

      <AdSlot slot="region-top" />

      <section aria-labelledby="sigungu-heading" className="mt-8">
        <h2 id="sigungu-heading" className="text-[20px] font-extrabold text-deep-900">
          {region.name} 시·군·구별 보기
        </h2>
        <p className="mt-1 text-[13.5px] text-ink-500">시·군·구를 선택하면 해당 지역 발급기 전체와 운영시간을 볼 수 있습니다.</p>
        <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {region.sigungu.map((sg) => (
            <li key={sg.slug}>
              <Link
                href={`/region/${region.slug}/${sg.slug}`}
                className="card flex items-center justify-between gap-2 px-3.5 py-3 text-[14px] font-semibold text-deep-900 hover:border-gold-200"
              >
                <span className="truncate">{sg.name}</span>
                <span className="chip bg-ink-100 text-[11.5px] text-ink-700">{sg.count}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="list-heading" className="mt-10">
        <h2 id="list-heading" className="text-[20px] font-extrabold text-deep-900">
          {region.name} 24시간·주말 운영 발급기
        </h2>
        <p className="mt-1 text-[13.5px] text-ink-500">
          24시간 → 주말·공휴일 → 늦은 마감 순으로 보여 줍니다. ‘지금 이용 가능’ 배지는 현재 시각(한국시간)과 운영시간을
          비교해 표시합니다.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {top.map((k) => (
            <KioskCard key={k.slug} k={k} />
          ))}
        </div>
        <p className="mt-3 text-[13px] text-ink-500">
          {region.name} 전체 {region.count.toLocaleString("ko-KR")}곳 중 24시간 운영 {stats.is24}곳, 주말·공휴일 운영{" "}
          {stats.weekend}곳입니다. 나머지 발급기는 위 시·군·구 페이지에서 확인할 수 있습니다.
        </p>
      </section>

      <AdSlot slot="region-bottom" />

      <section className="mt-10">
        <Faq items={faqs} title={`${region.name} 무인민원발급기 자주 묻는 질문`} />
      </section>

      <RegionNav current={region.slug} />

      <p className="mt-8 rounded-xl bg-ink-100/60 p-4 text-[12px] leading-relaxed text-ink-500">{DATA_NOTE}</p>
    </div>
  );
}
