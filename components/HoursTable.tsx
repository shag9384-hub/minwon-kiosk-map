import type { Kiosk } from "@/lib/types";
import { spanText } from "@/lib/hours";

export default function HoursTable({ k }: { k: Kiosk }) {
  const rows: { label: string; text: string; open: boolean }[] = [
    { label: "평일", text: spanText(k.weekday), open: Boolean(k.weekday) },
    { label: "주말·공휴일", text: spanText(k.holiday), open: Boolean(k.holiday) },
  ];

  return (
    <div className="overflow-hidden rounded-xl border border-ink-100">
      <table className="w-full border-collapse text-[15px]">
        <caption className="sr-only">{k.name} 무인민원발급기 운영시간</caption>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label} className={r.label === "주말·공휴일" ? "bg-gold-50" : ""}>
              <th scope="row" className="w-[110px] border-b border-ink-100 px-4 py-3 text-left font-semibold text-deep-900">
                {r.label}
              </th>
              <td className={`border-b border-ink-100 px-4 py-3 ${r.open ? "font-semibold text-ink-900" : "text-ink-500"}`}>
                {r.text}
                {!r.open && <span className="ml-1 text-[12px] font-normal">· 원본에 운영시간 없음</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
