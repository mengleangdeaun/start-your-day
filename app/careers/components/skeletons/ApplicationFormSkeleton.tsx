"use client";

import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function ApplicationFormSkeleton() {
  return (
    <div className="max-w-3xl mx-auto space-y-6 py-6">
      <Skeleton className="h-8 w-48" />
      <div className="space-y-4 p-6 border border-border bg-card">
        <Skeleton className="h-5 w-36" />
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-9 w-full" />
      </div>
    </div>
  );
}
