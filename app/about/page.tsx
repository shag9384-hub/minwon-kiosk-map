import type { Metadata } from "next";
import Link from "next/link";
import { meta } from "@/lib/data";
import { SITE, absUrl } from "@/lib/site";
import { DATA_NOTE, SOURCE_NOTE } from "@/lib/text";

export const metadata: Metadata = {
  title: "서비스 소개와 데이터 출처",
  description: `${SITE.name}은 행정안전부 「전국무인민원발급정보표준데이터」를 정리해 전국 무인민원발급기의 위치·운영시간·발급 가능 서류를 안내하는 공공데이터 정보 사이트입니다. 수집 방법과 기준일, 운영 원칙을 안내합니다.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="wrap py-6 sm:py-8">
      <header>
        <p className="text-[13px] font-bold text-gold-600">About</p>
        <h1 className="mt-1 text-[26px] font-extrabold leading-tight text-deep-900 sm:text-[32px]">
          {SITE.name}은 이렇게 만들었습니다
        </h1>
        <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-ink-700">
          주말이나 늦은 시간에 주민등록등본·가족관계증명서·등기부등본이 필요할 때, 어느 기기가 열려 있고 어떤 서류가
          나오는지 몰라 헛걸음하는 일을 줄이려고 만든 정보 사이트입니다. 행정기관이 아니며 서류를 대신 발급하지 않습니다.
        </p>
      </header>

      <section className="prose-ko mt-8 max-w-none">
        <h2>데이터 출처</h2>
        <table>
          <tbody>
            <tr>
              <th className="w-[140px]">원본</th>
              <td>
                행정안전부 <strong>전국무인민원발급정보표준데이터</strong>(공공데이터포털 15012893) — 지방행정 인허가·생활편의정보
                파일로 배포되는 무인민원발급기 설치정보
              </td>
            </tr>
            <tr>
              <th>원문 주소</th>
              <td>
                <a href={SITE.sourceUrl} target="_blank" rel="noopener noreferrer" className="text-gold-600 underline">
                  data.go.kr/data/15012893/standard.do
                </a>
                {" · "}
                파일: <span className="text-[13px] text-ink-500">{meta.sourceFileUrl}</span>
              </td>
            </tr>
            <tr>
              <th>수집 항목</th>
              <td>
                관리기관·발급기명, 설치장소 주소와 상세 위치, 설치장소 유형, 평일·공휴일 운영 시작·종료 시각, 운영시간 참고
                문구, 기관 누리집 주소, 가족관계증명서·등기사항증명서 발급 구분, 장애인 편의 기능 8종, 최종 수정일
              </td>
            </tr>
            <tr>
              <th>기준일</th>
              <td>
                {meta.sourceDate} 내려받음 (원본 파일 내 최종 수정 시점 최대 {meta.rawUpdatedMax})
              </td>
            </tr>
            <tr>
              <th>수록 규모</th>
              <td>
                사용 중인 발급기 {meta.total.toLocaleString("ko-KR")}곳 · 24시간 운영 {meta.is24.toLocaleString("ko-KR")}곳 ·
                주말·공휴일 운영 {meta.weekend.toLocaleString("ko-KR")}곳 · 가족관계증명서 {meta.fam.toLocaleString("ko-KR")}곳 ·
                등기사항증명서 {meta.reg.toLocaleString("ko-KR")}곳 · {meta.sidoCount}개 시·도 {meta.sigunguCount}개 시·군·구
              </td>
            </tr>
            <tr>
              <th>제외</th>
              <td>원본에서 사용 여부가 ‘미사용’으로 표시된 {meta.closed}곳은 목록에서 제외했습니다.</td>
            </tr>
          </tbody>
        </table>

        <h2>수집·가공 방법</h2>
        <ul>
          <li>행정안전부가 매일 갱신해 배포하는 전국 설치정보 파일을 내려받아 정리했습니다.</li>
          <li>주소는 도로명주소의 시·도와 시·군·구를 기준으로 묶었고, 시·도 표기가 빠진 주소는 원본 관리기관 정보로 보정했습니다.</li>
          <li>
            운영시간은 원본의 ‘평일 운영 시작·종료’, ‘공휴일 운영 시작·종료’ 값을 분 단위로 옮겼습니다. 종료 시각 24:00은
            24시간 운영으로 표시합니다.
          </li>
          <li>
            같은 기관이 함께 배포하는 발급제증명 파일(기기별 발급 가능 민원 목록)을 기기 코드로 연결해, 상세 페이지에 발급
            가능 서류를 표시했습니다. 이 파일은 일부 기관만 포함되어 있습니다({meta.docNote}).
          </li>
          <li>좌표는 원본에 없습니다. 추정 좌표를 만들지 않고 지도는 주소 검색으로 연결합니다.</li>
        </ul>

        <h2>사이트 구성</h2>
        <ul>
          <li>
            <Link href="/" className="text-gold-600 underline">
              홈
            </Link>
            : 현재 시각 기준 ‘지금 이용 가능’ 검색, 24시간·주말·가족관계증명서 필터
          </li>
          <li>/region/[시·도]: 시·도별 발급기 현황과 시·군·구 목록</li>
          <li>/region/[시·도]/[시·군·구]: 지역 발급기 전체 목록(운영시간·서류 표시)</li>
          <li>
            /kiosk/[발급기]: 운영시간표, 발급 가능 서류, 장애인 편의 기능, 같은 지역 다른 발급기 — 24시간 운영{" "}
            {meta.detail.toLocaleString("ko-KR")}곳과 주말·공휴일 운영 중 마감이 늦은 기기에 상세 페이지를 만듭니다.
          </li>
          <li>
            <Link href="/guide" className="text-gold-600 underline">
              이용 가이드
            </Link>
            : 주말·야간 발급, 지문인식 문제, 서류·수수료, 처음 이용하기
          </li>
        </ul>

        <h2>운영 원칙</h2>
        <ul>
          <li>공공데이터에 없는 값은 추정해서 채우지 않습니다. 비어 있는 항목은 ‘미등록’으로 표시합니다.</li>
          <li>광고는 애드센스를 통해서만 표시하며, 광고 수익이 특정 기관이나 서비스 추천으로 이어지지 않습니다.</li>
          <li>발급기를 평가하거나 순위를 매기지 않습니다. 목록 순서는 운영 조건(24시간·주말)과 이름 순입니다.</li>
          <li>오류 제보를 받으면 원본과 대조해 반영합니다.</li>
        </ul>

        <h2>한계와 면책</h2>
        <p>{DATA_NOTE}</p>
        <p>{SOURCE_NOTE}</p>
        <p>
          임시공휴일, 기기 점검·고장, 건물 출입 통제, 서류 재고(용지) 상황은 이 사이트에 실시간으로 반영되지 않습니다.
          지자체 안내와 기기 화면이 우선합니다.
        </p>

        <h2>함께 쓰는 공공데이터 지도</h2>
        <ul>
          {SITE.siblings.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-gold-600 underline">
                {s.name}
              </a>{" "}
              — {s.desc}
            </li>
          ))}
          <li>
            <a href={SITE.hub.url} target="_blank" rel="noopener noreferrer" className="text-gold-600 underline">
              {SITE.hub.name}
            </a>{" "}
            — {SITE.hub.note}
          </li>
        </ul>

        <p className="mt-6 text-[13px] text-ink-500">
          문의·오류 제보:{" "}
          <Link href="/contact" className="underline">
            문의 페이지
          </Link>{" "}
          · {SITE.issues} · 사이트 주소: {absUrl("/")}
        </p>
      </section>
    </div>
  );
}
