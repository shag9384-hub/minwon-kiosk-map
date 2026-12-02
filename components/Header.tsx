import Link from "next/link";
import { SITE } from "@/lib/site";

export default function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-ink-100 bg-white/95 backdrop-blur">
      <div className="wrap flex h-16 items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2" aria-label={`${SITE.name} 홈`}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-deep-900">
            <KioskIcon />
          </span>
          <span className="leading-tight">
            <span className="block text-[17px] font-extrabold text-deep-900">{SITE.name}</span>
            <span className="block text-[11px] font-medium text-ink-500">무인민원발급기 찾기</span>
          </span>
        </Link>

        <nav aria-label="주요 메뉴" className="flex items-center gap-1 text-[13px] font-semibold text-ink-700 sm:gap-2 sm:text-[14px]">
          <Link href="/#regions" className="rounded-lg px-2.5 py-2 hover:bg-ink-100">
            지역별
          </Link>
          <Link href="/guide" className="rounded-lg px-2.5 py-2 hover:bg-ink-100">
            이용 가이드
          </Link>
          <Link href="/about" className="hidden rounded-lg px-2.5 py-2 hover:bg-ink-100 sm:block">
            소개
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function KioskIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="#fcd34d" strokeWidth="1.9" aria-hidden="true">
      <rect x="4" y="2.5" width="16" height="19" rx="2.5" />
      <path d="M8 7h8M8 11h5" strokeLinecap="round" />
      <rect x="8" y="15" width="8" height="3.5" rx="1" />
    </svg>
  );
}

export function ClockIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5V12l3 2" strokeLinecap="round" />
    </svg>
  );
}

export function PinIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
      <path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z" strokeLinejoin="round" />
      <circle cx="12" cy="10" r="2.4" />
    </svg>
  );
}

export function DocIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
      <path d="M7 3.5h7l4 4V20a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 20V5a1.5 1.5 0 0 1 1-1.5Z" strokeLinejoin="round" />
      <path d="M13.5 3.5V8H18" strokeLinejoin="round" />
    </svg>
  );
}
