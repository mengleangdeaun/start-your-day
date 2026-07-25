"use client";

import React from "react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionText?: string;
  actionLink?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  actionText,
  actionLink = "/careers",
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center bg-card border border-border space-y-3">
      {icon && <div className="text-muted-foreground">{icon}</div>}
      <h3 className="text-sm font-semibold text-foreground">{title}</h3>
      {description && <p className="text-xs text-muted-foreground max-w-sm">{description}</p>}
      {actionText && (
        <Link
          href={actionLink}
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-2 text-xs")}
        >
          {actionText}
        </Link>
      )}
    </div>
  );
}
