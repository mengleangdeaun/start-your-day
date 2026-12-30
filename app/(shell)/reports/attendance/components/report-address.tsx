"use client";

import { parseISO } from "date-fns";
import { usePathname, useSearchParams } from "next/navigation";
import { DateRangePicker } from "@/components/shared/date-range-picker";
import { getToday } from "@/lib/today";
import { getPeriod, type Period, toDay } from "../report";

/** The tab and dates are in the address, so that Back and refresh keep them. */
export function useReportAddress() {
  const pathname = usePathname();
  const params = useSearchParams();
  const from = params.get("from");
  const to = params.get("to");

  return {
    tab: params.get("tab"),
    hasDates: Boolean(from),
    getPeriod: (start: "today" | "month") => getPeriod(from, to, start),
    change: (changes: Partial<Record<"tab" | "from" | "to", string>>) => {
      const next = new URLSearchParams(params);
      for (const [key, value] of Object.entries(changes)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      window.history.replaceState(null, "", next.size ? `?${next}` : pathname);
    },
  };
}

export function ReportDates({ period, onChange }: { period: Period; onChange: (dates: { from: string; to: string }) => void }) {
  return (
    <DateRangePicker
      value={{ from: parseISO(period.start_date), to: parseISO(period.end_date) }}
      onChange={(range) =>
        onChange({
          from: range?.from ? toDay(range.from) : "",
          to: range?.to ? toDay(range.to) : "",
        })
      }
      maxDate={getToday().to}
      showClear={false}
      className="w-64"
    />
  );
}
