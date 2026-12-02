import type { Kiosk } from "@/lib/types";
import { hoursPair, kioskCompactHours } from "@/lib/hours";
import LiveStatus from "./LiveStatus";

function badges(k: Kiosk) {
  const list: { text: string; cls: string }[] = [];
  if (k.is24) list.push({ text: "24시간", cls: "bg-deep-900 text-gold-200" });
  if (k.weekend) list.push({ text: "주말·공휴일", cls: "bg-gold-50 text-gold-700 ring-1 ring-gold-200" });
  if (k.fam) list.push({ text: "가족관계", cls: "bg-white text-deep-800 ring-1 ring-deep-100" });
  if (k.reg) list.push({ text: "등기부등본", cls: "bg-white text-ink-700 ring-1 ring-ink-100" });
  return list;
}

export default function KioskCard({ k, showAddress = true }: { k: Kiosk; showAddress?: boolean }) {
  const pair = hoursPair(k);
  const nameEl = k.detail_page ? (
    <a href={`/kiosk/${k.slug}`} className="hover:underline underline-offset-4">
      {k.name}
    </a>
  ) : (
    <span>{k.name}</span>
  );

  return (
    <article className="card p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-1.5">
        {badges(k).map((b) => (
          <span key={b.text} className={`chip ${b.cls}`}>
            {b.text}
          </span>
        ))}
        <span className="chip bg-white text-ink-500 ring-1 ring-ink-100">{k.sigungu}</span>
        <LiveStatus schedule={kioskCompactHours(k)} size="sm" className="ml-auto" />
      </div>

      <h3 className="mt-2.5 text-[18px] font-extrabold leading-snug text-deep-900">{nameEl}</h3>
      {showAddress && <p className="mt-1 text-[13.5px] leading-relaxed text-ink-500">{k.address}</p>}
      {k.detail && <p className="mt-0.5 text-[12.5px] text-ink-500">위치: {k.detail}</p>}

      <dl className="mt-3 grid grid-cols-2 gap-1 text-center text-[12px] sm:text-[12.5px]">
        <div className="rounded-lg bg-ink-100/60 py-1.5">
          <dt className="text-ink-500">평일</dt>
          <dd className="font-semibold text-deep-900">{pair.weekday}</dd>
        </div>
        <div className="rounded-lg bg-ink-100/60 py-1.5">
          <dt className="text-ink-500">주말·공휴일</dt>
          <dd className="font-semibold text-deep-900">{pair.weekend}</dd>
        </div>
      </dl>

      <div className="mt-3 grid grid-cols-[1fr_auto] gap-2">
        <a
          href={`https://map.naver.com/p/search/${encodeURIComponent(`${k.address} ${k.name}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary"
          aria-label={`${k.name} 네이버지도에서 찾기`}
        >
          길찾기
        </a>
        <a
          href={`https://map.kakao.com/link/search/${encodeURIComponent(`${k.address} ${k.name}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-ghost"
          aria-label={`${k.name} 카카오맵에서 찾기`}
        >
          카카오맵
        </a>
      </div>
      {k.detail_page ? (
        <a href={`/kiosk/${k.slug}`} className="mt-2 block text-center text-[13px] font-semibold text-ink-500 hover:text-deep-900">
          운영시간·발급 서류 자세히 →
        </a>
      ) : (
        <p className="mt-2 text-center text-[12px] text-ink-500">운영시간과 발급 서류는 위 표와 시·군·구 목록에서 확인하세요.</p>
      )}
    </article>
  );
}

/** 시·군·구 목록처럼 수가 많은 곳에서 쓰는 한 줄 형태 */
export function KioskRow({ k }: { k: Kiosk }) {
  const pair = hoursPair(k);
  return (
    <li className="flex items-start gap-3 px-4 py-3">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <h3 className="truncate text-[15px] font-bold text-deep-900">
            {k.detail_page ? (
              <a href={`/kiosk/${k.slug}`} className="hover:underline">
                {k.name}
              </a>
            ) : (
              k.name
            )}
          </h3>
          {k.is24 && <span className="chip bg-deep-900 py-0.5 text-[10.5px] text-gold-200">24시간</span>}
          {k.weekend && !k.is24 && (
            <span className="chip bg-gold-50 py-0.5 text-[10.5px] text-gold-700 ring-1 ring-gold-200">주말</span>
          )}
          {k.fam && <span className="chip bg-white py-0.5 text-[10.5px] text-ink-700 ring-1 ring-ink-100">가족관계</span>}
          {k.reg && <span className="chip bg-white py-0.5 text-[10.5px] text-ink-700 ring-1 ring-ink-100">등기부등본</span>}
        </div>
        <p className="mt-0.5 text-[12.5px] text-ink-500">
          평일 {pair.weekday} · 주말·공휴일 {pair.weekend}
        </p>
        <p className="mt-0.5 truncate text-[12px] text-ink-500">
          {k.address}
          {k.detail ? ` · ${k.detail}` : ""}
        </p>
      </div>
      <a
        href={`https://map.naver.com/p/search/${encodeURIComponent(`${k.address} ${k.name}`)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="shrink-0 rounded-lg bg-gold-50 px-3 py-2 text-[12.5px] font-bold text-gold-700 ring-1 ring-gold-200"
        aria-label={`${k.name} 지도에서 보기`}
      >
        지도
      </a>
    </li>
  );
}
