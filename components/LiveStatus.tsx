"use client";

import { useEffect, useState } from "react";
import { openState, parseCompactSpans, type OpenState } from "@/lib/hours";

type Props = {
  /** "0530-2300|0530-2300" 형태의 압축 시간표 */
  schedule: string;
  size?: "sm" | "md";
  className?: string;
};

const STYLES: Record<OpenState["state"], string> = {
  open: "bg-gold-100 text-gold-700",
  before: "bg-amber-100 text-amber-700",
  closed: "bg-ink-100 text-ink-500",
};

const DOT: Record<OpenState["state"], string> = {
  open: "bg-gold-500",
  before: "bg-amber-500",
  closed: "bg-ink-300",
};

export default function LiveStatus({ schedule, size = "md", className = "" }: Props) {
  const [status, setStatus] = useState<OpenState | null>(null);

  useEffect(() => {
    const spans = parseCompactSpans(schedule);
    const tick = () => setStatus(openState(spans, new Date()));
    tick();
    const id = window.setInterval(tick, 60_000);
    return () => window.clearInterval(id);
  }, [schedule]);

  const isSmall = size === "sm";

  if (!status) {
    return (
      <span className={`chip bg-ink-100 text-ink-500 ${isSmall ? "text-[11px]" : ""} ${className}`} aria-hidden="true">
        <span className="h-1.5 w-1.5 rounded-full bg-ink-300" />
        운영 여부
      </span>
    );
  }

  return (
    <span
      className={`chip ${STYLES[status.state]} ${isSmall ? "text-[11px] px-2 py-0.5" : ""} ${className}`}
      title={`${status.label} · ${status.detail}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${DOT[status.state]} ${status.state === "open" ? "animate-pulse" : ""}`} />
      <span className="font-bold">{status.label}</span>
      <span className="font-medium opacity-80">{status.detail}</span>
    </span>
  );
}
