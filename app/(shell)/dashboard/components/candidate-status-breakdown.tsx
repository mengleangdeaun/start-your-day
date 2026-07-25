"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  Users, 
  CheckCircle2, 
  XCircle, 
  Award, 
  Clock, 
  FileText, 
  ArrowRight
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { CandidateBreakdown } from "../types";

interface CandidateStatusBreakdownProps {
  breakdown: CandidateBreakdown;
  totalCandidates: number;
  isLoading?: boolean;
}

const statusDefinitions: {
  key: keyof CandidateBreakdown;
  label: string;
  description: string;
  icon: React.ElementType;
  color: string;
  badgeClass: string;
  barColor: string;
}[] = [
  {
    key: "applied",
    label: "Applied",
    description: "New job applications submitted",
    icon: FileText,
    color: "text-blue-600 dark:text-blue-400",
    badgeClass: "bg-blue-50/80 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border-blue-200 dark:border-blue-800/80",
    barColor: "bg-blue-500",
  },
  {
    key: "test_in_progress",
    label: "Quiz Testing",
    description: "Currently taking quiz / evaluation",
    icon: Clock,
    color: "text-purple-600 dark:text-purple-400",
    badgeClass: "bg-purple-50/80 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300 border-purple-200 dark:border-purple-800/80",
    barColor: "bg-purple-500",
  },
  {
    key: "test_completed",
    label: "Quiz Completed",
    description: "Evaluation test passed",
    icon: CheckCircle2,
    color: "text-emerald-600 dark:text-emerald-400",
    badgeClass: "bg-emerald-50/80 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/80",
    barColor: "bg-emerald-500",
  },
  {
    key: "interviewing",
    label: "Interviewing",
    description: "Scheduled or conducting interview",
    icon: Users,
    color: "text-amber-600 dark:text-amber-400",
    badgeClass: "bg-amber-50/80 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 border-amber-200 dark:border-amber-800/80",
    barColor: "bg-amber-500",
  },
  {
    key: "shortlisted",
    label: "Shortlisted",
    description: "Passed initial rounds & top picks",
    icon: Award,
    color: "text-pink-600 dark:text-pink-400",
    badgeClass: "bg-pink-50/80 text-pink-700 dark:bg-pink-950/50 dark:text-pink-300 border-pink-200 dark:border-pink-800/80",
    barColor: "bg-pink-500",
  },
  {
    key: "rejected",
    label: "Rejected",
    description: "Applications not selected",
    icon: XCircle,
    color: "text-red-600 dark:text-red-400",
    badgeClass: "bg-red-50/80 text-red-700 dark:bg-red-950/50 dark:text-red-300 border-red-200 dark:border-red-800/80",
    barColor: "bg-red-500",
  },
  {
    key: "hired",
    label: "Hired",
    description: "Successfully onboarded as employee",
    icon: CheckCircle2,
    color: "text-green-600 dark:text-green-400",
    badgeClass: "bg-green-50/80 text-green-700 dark:bg-green-950/50 dark:text-green-300 border-green-200 dark:border-green-800/80",
    barColor: "bg-green-600",
  },
];

export function CandidateStatusBreakdown({
  breakdown,
  totalCandidates,
  isLoading,
}: CandidateStatusBreakdownProps) {
  const router = useRouter();

  const handleNavigate = (statusKey: string) => {
    router.push(`/talent/candidates?status=${statusKey}`);
  };

  return (
    <TooltipProvider>
      <div className="bg-card rounded-none p-6 border space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b pb-4">
          <div>
            <h2 className="text-lg font-bold text-foreground">
              Candidate Pipeline Breakdown
            </h2>
            <p className="text-xs text-muted-foreground">
              Real-time applicant distribution across 7 recruitment lifecycle stages
            </p>
          </div>
          <Link
            href="/talent/candidates"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
          >
            Manage Candidates <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Pipeline Composite Progress Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground font-medium">
            <span>Candidate Distribution</span>
            <span>{totalCandidates} Total Applications</span>
          </div>

          <div className="h-4 w-full bg-muted/60 rounded-none overflow-hidden flex gap-0.5 p-0.5">
            {statusDefinitions.map((def) => {
              const count = breakdown?.[def.key] ?? 0;
              const percentage = totalCandidates > 0 ? (count / totalCandidates) * 100 : 0;
              if (percentage === 0) return null;

              return (
                <Tooltip key={def.key}>
                  <TooltipTrigger
                    style={{ width: `${percentage}%` }}
                    className={`h-full ${def.barColor} transition-all duration-300 rounded-none cursor-pointer hover:opacity-85`}
                    onClick={() => handleNavigate(def.key)}
                  />
                  <TooltipContent side="top" className="rounded-none">
                    <p className="text-xs font-medium">
                      {def.label}: <span className="font-bold">{count}</span> ({percentage.toFixed(1)}%)
                    </p>
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </div>
        </div>

        {/* Status Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
          {statusDefinitions.map((def) => {
            const count = breakdown?.[def.key] ?? 0;
            const percentage = totalCandidates > 0 ? ((count / totalCandidates) * 100).toFixed(0) : "0";
            const IconComp = def.icon;

            return (
              <div
                key={def.key}
                onClick={() => handleNavigate(def.key)}
                className={`p-3.5 rounded-none border transition-all duration-200 cursor-pointer flex flex-col justify-between hover:-translate-y-0.5 ${def.badgeClass}`}
              >
                <div className="flex items-center justify-between gap-1 mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider truncate">
                    {def.label}
                  </span>
                  <IconComp className={`w-4 h-4 shrink-0 ${def.color}`} />
                </div>

                <div>
                  <div className="text-2xl font-black tracking-tight">
                    {isLoading ? (
                      <Skeleton className="h-6 w-10 rounded-none" />
                    ) : (
                      count
                    )}
                  </div>
                  <div className="text-[10px] font-medium opacity-75 mt-0.5">
                    {percentage}% of total
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </TooltipProvider>
  );
}
