import Link from "next/link";
import { SITE } from "@/lib/site";
import { meta } from "@/lib/data";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-ink-100 bg-white">
      <div className="wrap py-10">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-[16px] font-extrabold text-deep-900">{SITE.name}</p>
            <p className="mt-2 text-[13px] leading-relaxed text-ink-500">
              전국 무인민원발급기 {meta.total.toLocaleString("ko-KR")}곳의 위치·운영시간·발급 가능 서류를 정리했습니다.
              주말이나 야간에 주민등록등·초본, 가족관계증명서, 등기부등본을 뗄 곳을 빠르게 찾을 수 있게 도와드립니다.
            </p>
          </div>
          <div>
            <p className="text-[13px] font-bold text-deep-900">바로가기</p>
            <ul className="mt-2 space-y-1.5 text-[13px] text-ink-500">
              <li>
                <Link href="/guide" className="hover:text-deep-900">
                  무인민원발급기 이용 가이드
                </Link>
              </li>
              <li>
                <Link href="/region/seoul" className="hover:text-deep-900">
                  24시간 발급기 (서울)
                </Link>
              </li>
              <li>
                <Link href="/region/gyeonggi" className="hover:text-deep-900">
                  경기 발급기 목록
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-deep-900">
                  서비스 소개
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-deep-900">
                  개인정보처리방침
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-deep-900">
                  문의·오류 제보
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-[13px] font-bold text-deep-900">같이 쓰는 공공데이터 지도</p>
            <ul className="mt-2 space-y-1.5 text-[13px] text-ink-500">
              {SITE.siblings.map((s) => (
                <li key={s.url}>
                  <a href={s.url} className="hover:text-deep-900" target="_blank" rel="noopener noreferrer">
                    {s.name}
                    <span className="block text-[12px] text-ink-500/80">{s.desc}</span>
                  </a>
                </li>
              ))}
              <li>
                <a href={SITE.hub.url} className="font-semibold hover:text-deep-900" target="_blank" rel="noopener noreferrer">
                  {SITE.hub.name} — {SITE.hub.note} ↗
                </a>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-[13px] font-bold text-deep-900">데이터 출처</p>
            <p className="mt-2 text-[13px] leading-relaxed text-ink-500">
              {SITE.sourceName}(기준일 {meta.sourceDate})를 정리한 것입니다. 공공데이터를 가공해 제공하며, 실제 운영과
              다를 수 있습니다.
            </p>
            <a
              href={SITE.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block text-[12px] font-semibold text-gold-600 hover:underline"
            >
              공공데이터포털 원본 보기 ↗
            </a>
          </div>
        </div>

        <div className="mt-8 rounded-xl bg-ink-100/60 p-4 text-[12px] leading-relaxed text-ink-500">
          <strong className="text-ink-700">안내</strong> · 이 사이트는 행정기관이 아니며 민원 서류를 대신 발급하지
          않습니다. 운영시간과 발급 가능 서류는 기기마다 다르고 점검·고장으로 달라질 수 있습니다. 방문 전에 관리기관이나
          정부24 무인민원발급안내에서 확인하세요.
        </div>

        <div className="mt-6 flex flex-col gap-2 border-t border-ink-100 pt-5 text-[12px] text-ink-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {SITE.name}. 공공데이터 기반 정보 제공 사이트.</p>
          <p className="flex gap-3">
            <a href={SITE.issues} target="_blank" rel="noopener noreferrer" className="hover:text-deep-900">
              정보 오류 제보
            </a>
            <Link href="/privacy" className="hover:text-deep-900">
              개인정보처리방침
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
