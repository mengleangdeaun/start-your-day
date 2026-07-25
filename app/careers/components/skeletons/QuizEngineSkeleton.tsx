"use client";

import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function QuizEngineSkeleton() {
  return (
    <div className="max-w-xl mx-auto space-y-6 py-6">
      <Skeleton className="h-20 w-full" />
      <div className="p-6 border border-border bg-card space-y-4">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    </div>
  );
}
