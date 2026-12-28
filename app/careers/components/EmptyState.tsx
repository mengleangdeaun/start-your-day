"use client";

import React from "react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  actionText?: string;
  actionLink?: string;
  /** A button instead of a link */
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  description,
  actionText,
  actionLink = "/careers",
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl bg-card px-6 py-12 text-center text-sm">
      {icon && <div className="text-muted-foreground">{icon}</div>}
      <h2 className="text-base font-semibold text-balance">{title}</h2>
      {description && <p className="max-w-sm text-muted-foreground">{description}</p>}
      {actionText && onAction && (
        <Button variant="secondary" onClick={onAction} className="mt-2">
          {actionText}
        </Button>
      )}
      {actionText && !onAction && (
        <Link href={actionLink} className={buttonVariants({ variant: "secondary", className: "mt-2" })}>
          {actionText}
        </Link>
      )}
    </div>
  );
}
