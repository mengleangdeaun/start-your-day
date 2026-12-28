import Link from "next/link";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { statusConfig } from "@/app/(shell)/talent/candidates/types";
import { CandidateBreakdown } from "../types";

interface CandidateStatusBreakdownProps {
  breakdown: CandidateBreakdown;
  totalCandidates: number;
  isLoading?: boolean;
}

const stages: (keyof CandidateBreakdown)[] = [
  "applied",
  "test_in_progress",
  "test_completed",
  "interviewing",
  "shortlisted",
  "hired",
  "rejected",
];

export function CandidateStatusBreakdown({
  breakdown,
  totalCandidates,
  isLoading,
}: CandidateStatusBreakdownProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Candidate pipeline</CardTitle>
        <CardDescription>
          Where the candidates who applied in this period are now
        </CardDescription>
        <CardAction>
          <Link
            href="/talent/candidates"
            className="text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            View all
          </Link>
        </CardAction>
      </CardHeader>

      <CardContent>
        <ul className="-mx-2">
          {stages.map((stage) => {
            const count = breakdown[stage];
            const percent = totalCandidates > 0 ? (count / totalCandidates) * 100 : 0;

            return (
              <li key={stage}>
                <Link
                  href={`/talent/candidates?status=${stage}`}
                  className="grid min-h-10 grid-cols-[7.5rem_1fr_5.5rem] items-center gap-3 rounded-lg px-2 transition-colors duration-120 hover:bg-accent sm:grid-cols-[9rem_1fr_6rem] pointer-coarse:min-h-11"
                >
                  <span>{statusConfig[stage].label}</span>
                  {isLoading ? (
                    <Skeleton className="col-span-2 h-4" />
                  ) : (
                    <>
                      <span aria-hidden className="h-2 overflow-hidden rounded-sm bg-secondary">
                        <span
                          className="block h-full rounded-r-sm bg-primary"
                          style={{ width: `${percent}%` }}
                        />
                      </span>
                      <span className="grid grid-cols-2 text-right tabular-nums">
                        <span className="font-medium">{count.toLocaleString()}</span>
                        <span className="text-muted-foreground">{Math.round(percent)}%</span>
                      </span>
                    </>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
