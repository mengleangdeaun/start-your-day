import { format, parseISO } from "date-fns";
import { cn } from "@/lib/utils";

interface DayBarsProps {
  days: { day: string; count: number }[];
  /** The day that is shown on the page */
  chosen: string;
  onChoose: (day: string) => void;
}

/** How many people came on each day. A bar is a button that chooses its day. */
export function DayBars({ days, chosen, onChoose }: DayBarsProps) {
  const most = Math.max(1, ...days.map(({ count }) => count));

  return (
    <ul className="-mx-1 flex h-52">
      {days.map(({ day, count }) => {
        const date = parseISO(day);
        const isChosen = day === chosen;
        return (
          <li key={day} className="min-w-0 flex-1">
            <button
              type="button"
              aria-pressed={isChosen}
              aria-label={`${format(date, "EEEE, MMM d")}: ${count} present`}
              onClick={() => onChoose(day)}
              className="group flex size-full cursor-pointer flex-col items-center rounded-lg py-1 text-xs tabular-nums hover:bg-accent focus-visible:-outline-offset-2"
            >
              <span className="flex w-full min-h-0 flex-1 flex-col items-center justify-end gap-1">
                <span className={isChosen ? "font-semibold" : "text-muted-foreground"}>{count}</span>
                <span
                  className={cn(
                    "w-full max-w-5 rounded-t-sm sm:w-3/5",
                    isChosen ? "bg-primary" : "bg-input",
                    "max-sm:w-3"
                  )}
                  // The number above it needs a line
                  style={{ height: `calc((100% - 1.25rem) * ${count / most})` }}
                />
              </span>
              <span className={cn("w-full border-t pt-1", isChosen ? "font-semibold" : "text-muted-foreground")}>
                <span className="block">{format(date, "EEEEEE")}</span>
                <span className="block">{format(date, "d")}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
