import { ChevronRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

import { type DaySummary, type DayType, dayTypes } from "../attendance-dashboard";

interface DayStatsProps {
  /** Empty while it loads */
  summary?: DaySummary;
  isToday: boolean;
  onOpen: (type: DayType) => void;
}

const tileClass = "flex flex-col gap-1 rounded-xl bg-card p-5 text-left";

/** The four numbers of a day. Each opens the list of these people. */
export function DayStats({ summary, isToday, onOpen }: DayStatsProps) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {dayTypes.map(({ type, label }) => {
        const count = summary?.counts[type] ?? 0;
        const content = (
          <>
            <span className="flex items-center justify-between gap-2 text-sm text-muted-foreground group-hover:text-foreground">
              {label}
              {count > 0 && <ChevronRight aria-hidden className="size-4 shrink-0" />}
            </span>
            {summary ? (
              <>
                <span className="text-2xl font-semibold tabular-nums">{count}</span>
                <span className="text-xs text-muted-foreground tabular-nums">
                  of {summary.total} {summary.total === 1 ? "person" : "people"}
                  {/* Until they clock in, the CRM counts them as absent */}
                  {type === "absent" && isToday && count > 0 && ", some may still come"}
                </span>
              </>
            ) : (
              <>
                <Skeleton className="h-10 w-20" />
                <Skeleton className="h-4.5 w-28 max-w-full" />
              </>
            )}
          </>
        );

        return count > 0 ? (
          <button key={type} type="button" onClick={() => onOpen(type)} className={`group cursor-pointer ${tileClass}`}>
            {content}
          </button>
        ) : (
          <div key={type} className={tileClass}>
            {content}
          </div>
        );
      })}
    </div>
  );
}
