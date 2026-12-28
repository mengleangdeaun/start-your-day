import type { ElementType, ReactNode } from "react";
import Link from "next/link";
import { Calendar, UserCheck } from "lucide-react";
import { format, parseISO } from "date-fns";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TableEmpty } from "@/components/shared/table-empty";
import { interviewStatusConfig, statusConfig } from "@/app/(shell)/talent/candidates/types";
import { UpcomingInterview, RecentCandidate } from "../types";

interface RecentActivityWidgetProps {
  upcomingInterviews: UpcomingInterview[];
  recentCandidates: RecentCandidate[];
  isLoading?: boolean;
}

function formatDate(date: string | undefined, pattern: string) {
  if (!date) return "N/A";
  try {
    return format(parseISO(date), pattern);
  } catch {
    return date;
  }
}

interface ActivityRow {
  id: number;
  name?: string;
  job?: string;
  detail: string;
  badge: ReactNode;
}

function ActivityCard({
  title,
  description,
  href,
  rows,
  isLoading,
  emptyIcon,
  emptyTitle,
}: {
  title: string;
  description: string;
  href: string;
  rows: ActivityRow[];
  isLoading?: boolean;
  emptyIcon: ElementType;
  emptyTitle: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
        <CardAction>
          <Link
            href={href}
            className="text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            View all
          </Link>
        </CardAction>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-14" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <TableEmpty icon={emptyIcon} title={emptyTitle} />
        ) : (
          <ul className="-mx-2">
            {rows.map((row) => (
              <li key={row.id}>
                <Link
                  href={href}
                  className="flex items-center justify-between gap-3 rounded-lg px-2 py-2.5 transition-colors duration-120 hover:bg-accent"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{row.name || "Candidate"}</span>
                    <span className="block truncate text-muted-foreground">
                      {row.job || "Job position"}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {row.detail}
                    </span>
                  </span>
                  {row.badge}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

export function RecentActivityWidget({
  upcomingInterviews,
  recentCandidates,
  isLoading,
}: RecentActivityWidgetProps) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <ActivityCard
        title="Upcoming interviews"
        description="The next five, in all branches"
        href="/talent/interviews"
        isLoading={isLoading}
        emptyIcon={Calendar}
        emptyTitle="No upcoming interviews"
        rows={upcomingInterviews.map((item) => {
          const app = item.application || item.job_application;
          const date = formatDate(item.interview_date, "MMM d, yyyy, h:mm a");
          const place = item.location_or_link?.startsWith("http")
            ? "Online meeting"
            : item.location_or_link;
          return {
            id: item.id,
            name: app?.candidate?.full_name,
            job: app?.job_posting?.title,
            detail: place ? `${date} · ${place}` : date,
            badge: (
              <Badge variant={interviewStatusConfig[item.status]?.variant ?? "secondary"}>
                {interviewStatusConfig[item.status]?.label ?? item.status}
              </Badge>
            ),
          };
        })}
      />

      <ActivityCard
        title="Recent applications"
        description="The latest five, in all branches"
        href="/talent/candidates"
        isLoading={isLoading}
        emptyIcon={UserCheck}
        emptyTitle="No applications yet"
        rows={recentCandidates.map((item) => ({
          id: item.id,
          name: item.candidate?.full_name,
          job: item.job_posting?.title,
          detail: `Applied ${formatDate(item.created_at, "MMM d, yyyy")}`,
          badge: (
            <Badge variant={statusConfig[item.status]?.variant ?? "secondary"}>
              {statusConfig[item.status]?.label ?? item.status}
            </Badge>
          ),
        }))}
      />
    </div>
  );
}
