"use client";

import React from "react";
import { Clock, Check, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { ActivityStatus } from "../types";

interface ActivityStatusBadgeProps {
  status: ActivityStatus | string;
  className?: string;
}

export function ActivityStatusBadge({ status, className }: ActivityStatusBadgeProps) {
  if (!status) return <span className="text-muted-foreground text-xs">-</span>;

  const lower = status.toLowerCase();

  switch (lower) {
    case "submitted":
      return (
        <span
          className={cn(
            "inline-flex items-center gap-1.5 border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30",
            className
          )}
        >
          <Clock className="h-3 w-3 shrink-0" />
          Submitted
        </span>
      );

    case "reviewed":
      return (
        <span
          className={cn(
            "inline-flex items-center gap-1.5 border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
            className
          )}
        >
          <Check className="h-3 w-3 shrink-0" />
          Reviewed
        </span>
      );

    case "flagged":
      return (
        <span
          className={cn(
            "inline-flex items-center gap-1.5 border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30",
            className
          )}
        >
          <AlertTriangle className="h-3 w-3 shrink-0" />
          Flagged
        </span>
      );

    default:
      return (
        <span
          className={cn(
            "inline-flex items-center border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider bg-muted text-muted-foreground border-border",
            className
          )}
        >
          {status}
        </span>
      );
  }
}
