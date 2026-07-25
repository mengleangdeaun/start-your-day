"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Calendar, UserCheck, ArrowRight, MapPin, Clock } from "lucide-react";
import { format, parseISO } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { UpcomingInterview, RecentCandidate } from "../types";

interface RecentActivityWidgetProps {
  upcomingInterviews: UpcomingInterview[];
  recentCandidates: RecentCandidate[];
  isLoading?: boolean;
}

export function RecentActivityWidget({
  upcomingInterviews = [],
  recentCandidates = [],
  isLoading,
}: RecentActivityWidgetProps) {
  const router = useRouter();

  const formatDateString = (dateStr?: string, formatPattern: string = "MMM d, yyyy • h:mm a") => {
    if (!dateStr) return "N/A";
    try {
      return format(parseISO(dateStr), formatPattern);
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Upcoming Interviews */}
      <div className="bg-card rounded-none p-6 border space-y-4">
        <div className="flex items-center justify-between border-b pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-none bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-foreground">
                Upcoming Interviews
              </h3>
              <p className="text-xs text-muted-foreground">
                Scheduled candidate evaluation meetings
              </p>
            </div>
          </div>

          <Link
            href="/talent/interviews"
            className="text-xs font-semibold text-primary flex items-center gap-1 hover:underline"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 rounded-none" />
            ))}
          </div>
        ) : upcomingInterviews.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground text-xs">
            No upcoming interviews scheduled
          </div>
        ) : (
          <div className="space-y-3">
            {upcomingInterviews.map((item) => {
              const app = item.application || item.job_application;
              const candidateName = app?.candidate?.full_name || "Candidate";
              const jobTitle = app?.job_posting?.title || "Job Position";
              const formattedDate = formatDateString(item.interview_date, "MMM d, yyyy • h:mm a");

              return (
                <div
                  key={item.id}
                  onClick={() => router.push("/talent/interviews")}
                  className="p-3.5 rounded-none border bg-muted/30 hover:border-primary/50 hover:bg-muted/60 transition-all cursor-pointer flex items-center justify-between gap-2"
                >
                  <div className="space-y-1">
                    <div className="font-bold text-sm text-foreground">
                      {candidateName}
                    </div>
                    <div className="text-xs text-primary font-medium">
                      {jobTitle}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-muted-foreground/70" /> {formattedDate}
                      </span>
                      {item.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-muted-foreground/70" /> {item.location}
                        </span>
                      )}
                    </div>
                  </div>

                  <Badge variant="outline" className="px-2.5 py-1 text-[11px] font-bold capitalize rounded-none bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800">
                    {item.status || "Scheduled"}
                  </Badge>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Applications */}
      <div className="bg-card rounded-none p-6 border space-y-4">
        <div className="flex items-center justify-between border-b pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-none bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <UserCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-foreground">
                Recent Applications
              </h3>
              <p className="text-xs text-muted-foreground">
                Latest candidates who applied
              </p>
            </div>
          </div>

          <Link
            href="/talent/candidates"
            className="text-xs font-semibold text-primary flex items-center gap-1 hover:underline"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 rounded-none" />
            ))}
          </div>
        ) : recentCandidates.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground text-xs">
            No recent candidate applications found
          </div>
        ) : (
          <div className="space-y-3">
            {recentCandidates.map((item) => {
              const candidateName = item.candidate?.full_name || "Candidate";
              const jobTitle = item.job_posting?.title || "Job Position";
              const appliedDate = formatDateString(item.created_at, "MMM d, yyyy");

              return (
                <div
                  key={item.id}
                  onClick={() => router.push("/talent/candidates")}
                  className="p-3.5 rounded-none border bg-muted/30 hover:border-primary/50 hover:bg-muted/60 transition-all cursor-pointer flex items-center justify-between gap-2"
                >
                  <div className="space-y-1">
                    <div className="font-bold text-sm text-foreground">
                      {candidateName}
                    </div>
                    <div className="text-xs text-primary font-medium">
                      {jobTitle}
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      Applied on {appliedDate}
                    </div>
                  </div>

                  <Badge variant="secondary" className="px-2.5 py-1 text-[11px] font-bold capitalize rounded-none">
                    {item.status.replace(/_/g, " ")}
                  </Badge>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
