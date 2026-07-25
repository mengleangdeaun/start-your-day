"use client";

import React from "react";
import Link from "next/link";
import { Users, UserCheck, Briefcase, Calendar, ArrowUpRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { HrDashboardSummary } from "../types";

interface HrDashboardStatsProps {
  summary: HrDashboardSummary;
  isLoading?: boolean;
}

export function HrDashboardStats({ summary, isLoading }: HrDashboardStatsProps) {
  const stats = [
    {
      title: "Total Employees",
      value: summary?.total_employees ?? 0,
      subtext: `${summary?.active_employees ?? 0} Active Staff`,
      icon: Users,
      color: "from-blue-500/10 via-blue-500/5 to-transparent",
      iconColor: "text-blue-600 dark:text-blue-400 bg-blue-500/10 dark:bg-blue-500/20",
      borderColor: "hover:border-blue-300 dark:hover:border-blue-700",
      clickable: false,
      href: "",
    },
    {
      title: "Total Candidates",
      value: summary?.total_candidates ?? 0,
      subtext: "Applications in Period",
      icon: UserCheck,
      color: "from-purple-500/10 via-purple-500/5 to-transparent",
      iconColor: "text-purple-600 dark:text-purple-400 bg-purple-500/10 dark:bg-purple-500/20",
      borderColor: "hover:border-purple-300 dark:hover:border-purple-700",
      clickable: true,
      href: "/talent/candidates",
    },
    {
      title: "Total Job Postings",
      value: summary?.total_job_postings ?? 0,
      subtext: `${summary?.active_job_postings ?? 0} Published Vacancies`,
      icon: Briefcase,
      color: "from-emerald-500/10 via-emerald-500/5 to-transparent",
      iconColor: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 dark:bg-emerald-500/20",
      borderColor: "hover:border-emerald-300 dark:hover:border-emerald-700",
      clickable: true,
      href: "/talent/jobs",
    },
    {
      title: "Total Interviews",
      value: summary?.total_interviews ?? 0,
      subtext: "Scheduled & Conducted",
      icon: Calendar,
      color: "from-amber-500/10 via-amber-500/5 to-transparent",
      iconColor: "text-amber-600 dark:text-amber-400 bg-amber-500/10 dark:bg-amber-500/20",
      borderColor: "hover:border-amber-300 dark:hover:border-amber-700",
      clickable: true,
      href: "/talent/interviews",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {stats.map((stat, idx) => {
        const IconComponent = stat.icon;
        const CardContent = (
          <div
            className={`group relative overflow-hidden rounded-none bg-card p-5 border  transition-all duration-200 h-full flex flex-col justify-between ${
              stat.clickable
                ? `cursor-pointer hover:shadow-xs hover:-translate-y-0.5 ${stat.borderColor}`
                : "cursor-default"
            }`}
          >
            {/* Background subtle gradient */}
            <div className={`absolute inset-0 bg-linear-to-br ${stat.color} opacity-60 group-hover:opacity-100 transition-opacity pointer-events-none`} />

            <div className="relative z-10 flex flex-col justify-between h-full space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {stat.title}
                </span>
                <div className={`w-10 h-10 rounded-none flex items-center justify-center ${stat.iconColor} transition-transform group-hover:scale-105`}>
                  <IconComponent className="w-5 h-5" />
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-3xl font-extrabold text-foreground tracking-tight">
                  {isLoading ? (
                    <Skeleton className="h-8 w-20 rounded-none" />
                  ) : (
                    stat.value.toLocaleString()
                  )}
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-muted-foreground">
                    {stat.subtext}
                  </span>

                  {stat.clickable ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-primary group-hover:translate-x-0.5 transition-transform">
                      View Page <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  ) : (
                    <span className="text-[10px] text-muted-foreground/70 italic">
                      Informational
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        );

        return stat.clickable ? (
          <Link key={idx} href={stat.href} className="block">
            {CardContent}
          </Link>
        ) : (
          <React.Fragment key={idx}>{CardContent}</React.Fragment>
        );
      })}
    </div>
  );
}
