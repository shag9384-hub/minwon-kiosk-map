import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";
import { meta } from "@/lib/data";

export const metadata: Metadata = {
  title: "문의와 오류 제보",
  description: `${SITE.name}에 정보 오류를 알리거나 데이터·광고 관련 문의를 보내는 방법을 안내합니다.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="wrap py-6 sm:py-8">
      <header>
        <p className="text-[13px] font-bold text-gold-600">Contact</p>
        <h1 className="mt-1 text-[26px] font-extrabold leading-tight text-deep-900 sm:text-[32px]">문의와 오류 제보</h1>
        <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-ink-700">
          발급기 정보(운영시간·발급 서류·위치)가 실제와 다르면 알려 주세요. 원본 데이터와 대조한 뒤 반영합니다.
        </p>
      </header>

      <section className="prose-ko mt-8 max-w-none">
        <h2>가장 빠른 방법 — 저장소 이슈</h2>
        <p>
          발급기 이름과 주소(또는 상세 페이지 주소)를 함께 적어{" "}
          <a href={SITE.issues} target="_blank" rel="noopener noreferrer" className="text-gold-600 underline">
            {SITE.issues}
          </a>
          에 남겨 주세요. 공개 저장소이므로 주민등록번호·연락처 같은 개인정보는 적지 마세요.
        </p>

        <h2>이메일</h2>
        <p>
          <a href={`mailto:${SITE.contactEmail}`} className="text-gold-600 underline">
            {SITE.contactEmail}
          </a>
          로 보내 주셔도 됩니다. 제목에 “[무인민원발급기]”를 붙여 주시면 확인이 빠릅니다.
        </p>

        <h2>이런 내용을 알려 주세요</h2>
        <ul>
          <li>발급기가 없어졌거나 이전한 경우 (가능하면 현재 주소)</li>
          <li>운영시간이 실제와 다른 경우 (기기 안내문이나 현장 사진이 있으면 도움이 됩니다)</li>
          <li>가족관계증명서·등기사항증명서 발급 가능 여부가 잘못 표시된 경우</li>
          <li>지도 링크가 엉뚱한 곳을 가리키는 경우</li>
        </ul>

        <h2>이 사이트가 하지 않는 일</h2>
        <ul>
          <li>민원 서류의 대행 발급·대리 신청</li>
          <li>주민등록정보 조회, 발급 수수료 결제 대행</li>
          <li>특정 기관·업체의 유료 추천</li>
        </ul>

        <div className="mt-6 rounded-xl bg-ink-100/60 p-4 text-[13px] leading-relaxed text-ink-500">
          <p>
            데이터 출처: {SITE.sourceName} (기준일 {meta.sourceDate}). 수록 발급기 {meta.total.toLocaleString("ko-KR")}곳.
          </p>
          <p className="mt-1.5">
            <Link href="/about" className="font-semibold text-deep-900 underline">
              서비스 소개와 데이터 출처
            </Link>{" "}
            ·{" "}
            <Link href="/privacy" className="font-semibold text-deep-900 underline">
              개인정보처리방침
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
