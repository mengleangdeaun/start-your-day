import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { HrDashboardSummary } from "../types";

interface HrDashboardStatsProps {
  summary: HrDashboardSummary;
  isLoading?: boolean;
}

const tileClass = "flex flex-col gap-1 rounded-xl bg-card p-5";

export function HrDashboardStats({ summary, isLoading }: HrDashboardStatsProps) {
  const stats = [
    {
      label: "Employees",
      value: summary.total_employees,
      detail: `${summary.active_employees.toLocaleString()} active`,
    },
    {
      label: "Candidates",
      value: summary.total_candidates,
      detail: "Applied in this period",
      href: "/talent/candidates",
    },
    {
      label: "Job postings",
      value: summary.total_job_postings,
      detail: `${summary.active_job_postings.toLocaleString()} published`,
      href: "/talent/jobs",
    },
    {
      label: "Interviews",
      value: summary.total_interviews,
      detail: "Dated in this period",
      href: "/talent/interviews",
    },
  ];

  return (
    <section aria-label="Key numbers" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map(({ label, value, detail, href }) => {
        const content = (
          <>
            <span className="flex items-center justify-between gap-2 text-sm text-muted-foreground group-hover:text-foreground">
              {label}
              {href && <ChevronRight aria-hidden className="size-4 shrink-0" />}
            </span>
            {isLoading ? (
              <Skeleton className="h-10 w-20" />
            ) : (
              <span className="text-2xl font-semibold tabular-nums">{value.toLocaleString()}</span>
            )}
            {isLoading ? (
              <Skeleton className="h-4.5 w-28 max-w-full" />
            ) : (
              <span className="text-xs text-muted-foreground">{detail}</span>
            )}
          </>
        );

        return href ? (
          <Link key={label} href={href} className={`group ${tileClass}`}>
            {content}
          </Link>
        ) : (
          <div key={label} className={tileClass}>
            {content}
          </div>
        );
      })}
    </section>
  );
}
