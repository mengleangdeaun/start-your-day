"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface AttendanceStatusBadgeProps {
  status?: string | null;
  mins?: number;
  className?: string;
}

export function AttendanceStatusBadge({ status, mins, className }: AttendanceStatusBadgeProps) {
  if (!status) return <span className="text-muted-foreground text-xs">-</span>;

  const s = status.trim();

  const getStatusStyles = (str: string) => {
    const lower = str.toLowerCase();

    if (lower === "early" || lower === "overtime" || lower === "present") {
      return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30";
    }
    if (lower === "stay late" || lower === "stay_late") {
      return "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/30";
    }
    if (
      lower.includes("on time") ||
      lower.includes("on_time") ||
      lower === "in-on time" ||
      lower === "out-on time" ||
      lower === "on time"
    ) {
      return "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30";
    }
    if (lower === "warning") {
      return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30";
    }
    if (lower === "late" || lower === "early departure" || lower === "early_departure") {
      return "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/30";
    }
    if (lower === "absent") {
      return "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30";
    }

    return "bg-muted text-muted-foreground border-border";
  };

  const getDotColor = (str: string) => {
    const lower = str.toLowerCase();

    if (lower === "early" || lower === "overtime" || lower === "present") {
      return "bg-emerald-500";
    }
    if (lower === "stay late" || lower === "stay_late") {
      return "bg-indigo-500";
    }
    if (
      lower.includes("on time") ||
      lower.includes("on_time") ||
      lower === "in-on time" ||
      lower === "out-on time" ||
      lower === "on time"
    ) {
      return "bg-blue-500";
    }
    if (lower === "warning") {
      return "bg-amber-500";
    }
    if (lower === "late" || lower === "early departure" || lower === "early_departure") {
      return "bg-orange-500";
    }
    if (lower === "absent") {
      return "bg-rose-500";
    }

    return "bg-muted-foreground";
  };

  const formatMins = (m: number) => {
    if (m < 60) return `${m}mn`;
    const hrs = Math.floor(m / 60);
    const minsRemaining = Math.round(m % 60);
    return minsRemaining > 0 ? `${hrs}h ${minsRemaining}mn` : `${hrs}h`;
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap uppercase tracking-wider",
        getStatusStyles(s),
        className
      )}
    >
      <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", getDotColor(s))} />
      {s}
      {mins && mins > 0 ? ` : ${formatMins(mins)}` : ""}
    </span>
  );
}
