import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GUIDES, getGuide } from "@/lib/guides";
import { absUrl } from "@/lib/site";
import { GuideBody } from "@/components/GuideBody";
import Breadcrumb, { breadcrumbJsonLd } from "@/components/Breadcrumb";
import JsonLd from "@/components/JsonLd";
import AdSlot from "@/components/AdSlot";

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const g = getGuide(slug);
  if (!g) return {};
  return {
    title: g.title,
    description: g.description,
    alternates: { canonical: `/guide/${g.slug}` },
    openGraph: { title: g.title, description: g.description, url: absUrl(`/guide/${g.slug}`), type: "article" },
  };
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const g = getGuide(slug);
  if (!g) notFound();
  const others = GUIDES.filter((x) => x.slug !== g.slug);

  return (
    <div className="wrap py-6 sm:py-8">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: "홈", href: absUrl("/") },
            { name: "이용 가이드", href: absUrl("/guide") },
            { name: g.title, href: absUrl(`/guide/${g.slug}`) },
          ]),
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: g.title,
            description: g.description,
            url: absUrl(`/guide/${g.slug}`),
            inLanguage: "ko-KR",
            dateModified: g.updated,
            author: { "@type": "Organization", name: "민원발급기찾기" },
            publisher: { "@type": "Organization", name: "민원발급기찾기", url: absUrl("/") },
          },
        ]}
      />

      <Breadcrumb items={[{ name: "홈", href: "/" }, { name: "이용 가이드", href: "/guide" }, { name: g.navTitle }]} />

      <header className="mt-3">
        <p className="text-[13px] font-bold text-gold-600">가이드 · 약 {g.minutes}분</p>
        <h1 className="mt-1 text-[26px] font-extrabold leading-tight text-deep-900 sm:text-[34px]">{g.title}</h1>
        <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-ink-700">{g.lead}</p>
        <p className="mt-2 text-[12.5px] text-ink-500">최종 수정 {g.updated}</p>
      </header>

      <div className="mt-6">
        <GuideBody slug={g.slug} />
      </div>

      <AdSlot slot="guide-mid" />

      <section className="mt-10">
        <h2 className="text-[18px] font-extrabold text-deep-900">이어서 읽기</h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-3">
          {others.map((o) => (
            <li key={o.slug}>
              <Link href={`/guide/${o.slug}`} className="card block h-full p-4 hover:border-gold-200">
                <p className="text-[14.5px] font-bold leading-snug text-deep-900">{o.title}</p>
                <p className="mt-1 text-[12.5px] text-ink-500">약 {o.minutes}분</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-8 flex flex-wrap gap-2">
        <Link href="/" className="btn-primary">
          발급기 검색으로 가기
        </Link>
        <Link href="/#regions" className="btn-ghost">
          지역별로 찾기
        </Link>
      </div>
    </div>
  );
}
