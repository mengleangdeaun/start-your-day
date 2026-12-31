import { CalendarDays, CalendarOff } from "lucide-react";

import { getCrmPage } from "@/lib/crm-api";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

import { waitingNote } from "../quick-menu";
import { SideLink, sideRowClass } from "./side-link";

/** Requests, and the right to answer them. Their pages open with the pending ones. */
export const waitingKinds = [
  {
    title: "Leave requests",
    icon: CalendarDays,
    url: "/leave/requests",
    endpoint: "/hr/leave-requests",
    permission: "manage_leave_records",
  },
  {
    title: "Day off requests",
    icon: CalendarOff,
    url: "/leave/day-off-requests",
    endpoint: "/hr/day-off-requests",
    permission: "manage_day_offs",
  },
];

/** Loads on the server, after the page is already shown. */
export async function WaitingForYou({ kinds }: { kinds: typeof waitingKinds }) {
  const rows = await Promise.all(
    kinds.map(async ({ endpoint, ...kind }) => {
      // The CRM counts all of them, also when it sends only the newest one
      const { data } = await getCrmPage(
        `${endpoint}?status=pending&per_page=1`,
        "Failed to count the requests",
        (row): string => row.employee?.full_name ?? "Unknown employee"
      );
      return { ...kind, data };
    })
  );

  return (
    <ul>
      {rows.map(({ title, icon, url, data }) => (
        <li key={url}>
          {/* Without an answer it is not zero */}
          <SideLink href={url} icon={icon} title={title} note={data ? waitingNote(data.total, data.items[0]) : "Could not load"}>
            {data && data.total > 0 && (
              <Badge variant="warning" className="min-w-6 text-sm tabular-nums">
                {data.total}
              </Badge>
            )}
          </SideLink>
        </li>
      ))}
    </ul>
  );
}

export function WaitingLoading({ rows }: { rows: number }) {
  return (
    <div role="status" aria-label="Loading">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className={sideRowClass}>
          <Skeleton className="size-10 shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-3 w-36" />
          </div>
        </div>
      ))}
    </div>
  );
}
