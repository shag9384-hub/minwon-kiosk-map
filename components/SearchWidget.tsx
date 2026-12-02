"use client";

import { useEffect, useMemo, useState } from "react";
import { DAY_LABEL, openState, parseCompactSpans, spanText, kstParts, type OpenState } from "@/lib/hours";

type Item = {
  s: string;
  n: string;
  o: string;
  g: string;
  a: string;
  w: string;
  h: string;
  f: string;
  d: number;
  p: string;
};

type Props = {
  regions: { name: string; slug: string; count: number; is24: number }[];
};

const MAX = 12;

function flags(item: Item) {
  return { is24: item.f[0] === "1", weekend: item.f[1] === "1", fam: item.f[2] === "1", reg: item.f[3] === "1" };
}

function statusRank(s: OpenState) {
  return s.state === "open" ? 0 : s.state === "before" ? 1 : 2;
}

export default function SearchWidget({ regions }: Props) {
  const [data, setData] = useState<Item[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [q, setQ] = useState("");
  const [sido, setSido] = useState("all");
  const [openOnly, setOpenOnly] = useState(true);
  const [allDayOnly, setAllDayOnly] = useState(false);
  const [weekendOnly, setWeekendOnly] = useState(false);
  const [famOnly, setFamOnly] = useState(false);
  const [regOnly, setRegOnly] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const [expanded, setExpanded] = useState(false);

  const load = () => {
    if (data || loading) return;
    setLoading(true);
    fetch("/data/kiosk-index.json")
      .then((r) => r.json())
      .then((d: Item[]) => setData(d))
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    const t = window.setTimeout(load, 1200);
    return () => {
      window.clearInterval(id);
      window.clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const enriched = useMemo(() => {
    if (!data) return [];
    const nowDate = now ?? new Date();
    return data.map((item) => {
      const spans = parseCompactSpans(`${item.w}|${item.h}`);
      return { item, spans, status: openState(spans, nowDate) };
    });
  }, [data, now]);

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let list = enriched;
    if (sido !== "all") list = list.filter((x) => x.item.o === sido);
    if (needle) {
      const compact = needle.replace(/\s/g, "");
      list = list.filter(
        (x) =>
          x.item.n.toLowerCase().includes(needle) ||
          x.item.g.includes(needle) ||
          x.item.a.toLowerCase().includes(needle) ||
          x.item.n.replace(/\s/g, "").includes(compact) ||
          x.item.p.includes(needle)
      );
    }
    if (openOnly) list = list.filter((x) => x.status.state === "open");
    if (allDayOnly) list = list.filter((x) => flags(x.item).is24);
    if (weekendOnly) list = list.filter((x) => flags(x.item).weekend);
    if (famOnly) list = list.filter((x) => flags(x.item).fam);
    if (regOnly) list = list.filter((x) => flags(x.item).reg);
    return [...list].sort((a, b) => {
      const r = statusRank(a.status) - statusRank(b.status);
      if (r !== 0) return r;
      if (a.status.state === "open" && b.status.state === "open") {
        return (b.status.detail ?? "").localeCompare(a.status.detail ?? "");
      }
      return a.item.n.localeCompare(b.item.n, "ko");
    });
  }, [enriched, q, sido, openOnly, allDayOnly, weekendOnly, famOnly, regOnly]);

  const openCount = useMemo(() => enriched.filter((x) => x.status.state === "open").length, [enriched]);
  const shown = expanded ? results : results.slice(0, MAX);
  const p = now ? kstParts(now) : null;

  const reset = () => {
    setOpenOnly(false);
    setAllDayOnly(false);
    setWeekendOnly(false);
    setFamOnly(false);
    setRegOnly(false);
    setQ("");
    setSido("all");
  };

  return (
    <section aria-label="무인민원발급기 검색" className="card overflow-hidden" onFocusCapture={load} onClick={load}>
      <div className="border-b border-ink-100 bg-deep-900 px-4 py-3 text-white sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-1 text-[13px]">
          <span className="font-semibold">
            {p
              ? `${p.month}월 ${p.day}일 ${DAY_LABEL[p.weekday]} ${String(p.hour).padStart(2, "0")}:${String(p.minute).padStart(2, "0")}`
              : "지금 시각 확인 중"}
            <span className="ml-1 font-normal text-white/60">(한국시간)</span>
          </span>
          <span className="font-bold text-gold-200">
            {data ? (
              <>
                지금 이용 가능 <span className="text-[16px] text-white">{openCount.toLocaleString("ko-KR")}</span>곳
              </>
            ) : (
              "이용 가능 여부 확인 중…"
            )}
          </span>
        </div>
      </div>

      <div className="p-4 sm:p-5">
        <label htmlFor="search-input" className="sr-only">
          발급기 이름이나 동네로 검색
        </label>
        <div className="relative">
          <input
            id="search-input"
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setExpanded(false);
            }}
            onFocus={load}
            placeholder="발급기 이름·동네·기관 (예: 송도, 종로구, 주민센터, 역)"
            className="w-full rounded-xl border border-ink-300 bg-white px-4 py-3.5 pr-10 text-[16px] text-ink-900 outline-none placeholder:text-ink-500/70 focus:border-gold-500 focus:ring-2 focus:ring-gold-100"
            inputMode="search"
          />
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-500" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </span>
        </div>

        <div className="mt-3 -mx-1 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible">
          <button
            type="button"
            onClick={() => setSido("all")}
            className={`chip shrink-0 border px-3 py-2 ${
              sido === "all" ? "border-deep-900 bg-deep-900 text-white" : "border-ink-100 bg-white text-ink-700"
            }`}
            aria-pressed={sido === "all"}
          >
            전국
          </button>
          {regions.map((r) => (
            <button
              key={r.slug}
              type="button"
              onClick={() => {
                setSido(r.slug);
                setExpanded(false);
                load();
              }}
              className={`chip shrink-0 border px-3 py-2 ${
                sido === r.slug ? "border-deep-900 bg-deep-900 text-white" : "border-ink-100 bg-white text-ink-700"
              }`}
              aria-pressed={sido === r.slug}
            >
              {r.name}
              <span className={sido === r.slug ? "text-white/60" : "text-ink-500"}>{r.is24}</span>
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {[
            { on: openOnly, set: setOpenOnly, label: "지금 이용 가능" },
            { on: allDayOnly, set: setAllDayOnly, label: "24시간" },
            { on: weekendOnly, set: setWeekendOnly, label: "주말·공휴일" },
            { on: famOnly, set: setFamOnly, label: "가족관계증명서" },
            { on: regOnly, set: setRegOnly, label: "등기부등본" },
          ].map((f) => (
            <label
              key={f.label}
              className="flex cursor-pointer select-none items-center gap-2 rounded-lg bg-ink-100/60 px-2.5 py-2 text-[13.5px] font-semibold text-ink-700"
            >
              <input
                type="checkbox"
                checked={f.on}
                onChange={(e) => {
                  f.set(e.target.checked);
                  setExpanded(false);
                }}
                className="h-4 w-4 rounded border-ink-300 text-gold-500 focus:ring-gold-100"
              />
              {f.label}
            </label>
          ))}
          <span className="ml-auto text-[13px] text-ink-500">{data ? `${results.length.toLocaleString("ko-KR")}곳` : ""}</span>
        </div>
      </div>

      <div className="border-t border-ink-100 bg-ink-100/40 px-4 py-3 sm:px-5">
        {!data && (
          <p className="py-6 text-center text-[14px] text-ink-500">
            {loading
              ? "발급기 목록을 불러오고 있습니다…"
              : "검색어를 입력하거나 필터를 누르면 목록을 불러옵니다."}
          </p>
        )}
        {data && results.length === 0 && (
          <div className="py-6 text-center">
            <p className="text-[15px] font-semibold text-deep-900">조건에 맞는 발급기가 없습니다.</p>
            <p className="mt-1 text-[13.5px] text-ink-500">
              ‘지금 이용 가능’ 필터를 끄면 오늘 문을 닫은 기기도 함께 볼 수 있습니다.
            </p>
            <button
              type="button"
              onClick={reset}
              className="mt-3 rounded-lg bg-white px-3 py-2 text-[13px] font-semibold text-deep-900 ring-1 ring-ink-300"
            >
              필터 초기화
            </button>
          </div>
        )}

        <ul className="grid grid-cols-1 divide-y divide-ink-100 sm:grid-cols-2 sm:gap-x-6 sm:divide-y-0">
          {shown.map(({ item, spans, status }) => {
            const f = flags(item);
            return (
              <li key={item.s} className="flex items-start gap-3 border-ink-100 py-3 sm:border-b">
                <div className="min-w-0 flex-1">
                  {item.d ? (
                    <a href={`/kiosk/${item.s}`} className="block truncate text-[15.5px] font-bold text-deep-900 hover:underline">
                      {item.n}
                    </a>
                  ) : (
                    <span className="block truncate text-[15.5px] font-bold text-deep-900">{item.n}</span>
                  )}
                  <p className="mt-0.5 truncate text-[12.5px] text-ink-500">
                    {item.g} · {item.p}
                  </p>
                  <p className="mt-0.5 truncate text-[12px] text-ink-500">
                    {status.todayKind} {status.todayText === "운영 안 함" ? "휴무" : status.todayText}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[12px] font-semibold">
                    <span
                      className={
                        status.state === "open" ? "text-gold-600" : status.state === "before" ? "text-amber-600" : "text-ink-500"
                      }
                    >
                      ● {status.label} {status.detail}
                    </span>
                    {f.is24 && <span className="chip bg-deep-900 py-0.5 text-[10px] text-gold-200">24시간</span>}
                    {f.fam && <span className="chip bg-white py-0.5 text-[10px] text-ink-500 ring-1 ring-ink-100">가족관계</span>}
                    {f.reg && <span className="chip bg-white py-0.5 text-[10px] text-ink-500 ring-1 ring-ink-100">등기</span>}
                  </p>
                </div>
                <a
                  href={`https://map.naver.com/p/search/${encodeURIComponent(`${item.a} ${item.n}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 rounded-lg bg-gold-500 px-3 py-2 text-[13px] font-bold text-white"
                  aria-label={`${item.n} 지도에서 찾기`}
                >
                  지도
                </a>
              </li>
            );
          })}
        </ul>

        {!expanded && results.length > MAX && (
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="mt-2 w-full rounded-xl bg-white py-3 text-[14px] font-bold text-deep-900 ring-1 ring-ink-300"
          >
            {(results.length - MAX).toLocaleString("ko-KR")}곳 더 보기
          </button>
        )}
      </div>
    </section>
  );
}
