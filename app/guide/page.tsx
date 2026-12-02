import type { Metadata } from "next";
import Link from "next/link";
import { GUIDES } from "@/lib/guides";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "무인민원발급기 이용 가이드 — 주말·야간 발급, 지문인식, 수수료",
  description:
    "주말·야간에 등본과 가족관계증명서를 떼는 법, 지문인식이 안 될 때 대처법, 발급기별 가능 서류와 수수료 차이, 처음 이용하는 순서를 4편으로 정리했습니다.",
  alternates: { canonical: "/guide" },
};

export default function GuideIndexPage() {
  return (
    <div className="wrap py-6 sm:py-8">
      <header>
        <p className="text-[13px] font-bold text-gold-600">Guide</p>
        <h1 className="mt-1 text-[26px] font-extrabold leading-tight text-deep-900 sm:text-[32px]">
          무인민원발급기 이용 가이드
        </h1>
        <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-ink-700">
          발급기 앞에서 막히는 이유는 대부분 세 가지입니다. 운영시간, 발급 가능 서류, 본인 확인. 각각을 따로 정리했습니다.
        </p>
      </header>

      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {GUIDES.map((g) => (
          <li key={g.slug}>
            <Link href={`/guide/${g.slug}`} className="card flex h-full flex-col p-5 transition hover:-translate-y-0.5 hover:border-gold-200">
              <p className="text-[12px] font-semibold text-gold-600">약 {g.minutes}분</p>
              <p className="mt-1 text-[17px] font-extrabold leading-snug text-deep-900">{g.title}</p>
              <p className="mt-1.5 text-[14px] leading-relaxed text-ink-700">{g.lead}</p>
              <span className="mt-3 text-[13px] font-semibold text-deep-900">읽어 보기 →</span>
            </Link>
          </li>
        ))}
      </ul>

      <section className="mt-10 rounded-2xl bg-ink-100/60 p-5 text-[13.5px] leading-relaxed text-ink-700">
        <h2 className="text-[15px] font-bold text-deep-900">바로 찾아보기</h2>
        <ul className="mt-2 flex flex-wrap gap-2">
          <li>
            <Link href="/#regions" className="chip border border-ink-100 bg-white px-3 py-2 text-ink-700">
              시·도별 발급기
            </Link>
          </li>
          <li>
            <Link href="/region/seoul" className="chip border border-ink-100 bg-white px-3 py-2 text-ink-700">
              서울 24시간 발급기
            </Link>
          </li>
          <li>
            <Link href="/region/gyeonggi" className="chip border border-ink-100 bg-white px-3 py-2 text-ink-700">
              경기 발급기
            </Link>
          </li>
          <li>
            <Link href="/about" className="chip border border-ink-100 bg-white px-3 py-2 text-ink-700">
              데이터 출처·수집 방법
            </Link>
          </li>
        </ul>
        <p className="mt-3 text-[12.5px] text-ink-500">
          이 가이드는 {SITE.sourceName}와 각 지자체·정부24 안내를 참고해 작성했습니다. 수수료·운영 기준은 2026년 12월
          기준입니다.
        </p>
      </section>
    </div>
  );
}
