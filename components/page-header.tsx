"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

/**
 * Root container — full-width with a bottom border and bottom margin.
 */
function PageHeader({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-2 border-b pb-4 mb-6", className)}>
      {children}
    </div>
  );
}

/**
 * Optional top row that shows a Back button.
 * Renders nothing when `showBack` is false.
 */
function PageHeaderNav({
  showBack = false,
  className,
}: {
  showBack?: boolean;
  className?: string;
}) {
  const router = useRouter();

  if (!showBack) return null;

  return (
    <div className={cn("flex items-center", className)}>
      <Button
        variant="ghost"
        size="sm"
        className="h-7 gap-1 px-2 text-muted-foreground hover:text-foreground transition-colors"
        onClick={() => router.back()}
      >
        <ChevronLeft className="h-4 w-4" />
        <span className="text-sm">Back</span>
      </Button>
    </div>
  );
}

/**
 * Left-aligned text block for title + description.
 */
function PageHeaderContent({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-1", className)}>{children}</div>
  );
}

/**
 * Page title — rendered as `<h1>` by default.
 */
function PageHeaderTitle({
  as: Tag = "h1",
  className,
  children,
}: {
  as?: "h1" | "h2";
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Tag
      className={cn(
        "text-2xl font-semibold tracking-tight text-primary",
        className
      )}
    >
      {children}
    </Tag>
  );
}

/**
 * Optional subtitle beneath the title.
 */
function PageHeaderDescription({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <p className={cn("text-sm text-secondary-foreground", className)}>{children}</p>
  );
}

/**
 * Right-aligned slot for action buttons / controls.
 */
function PageHeaderActions({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex items-center gap-2 ml-auto", className)}>
      {children}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Convenience: pre-assembled variant
// ---------------------------------------------------------------------------

/**
 * All-in-one `PageHeader` wrapper. Sets title, description, optional back
 * button, and an optional actions slot.
 *
 * Breadcrumbs are handled separately via `useBreadcrumbs()` from
 * `@/lib/breadcrumb-context` — they render in the app topbar.
 *
 * @example
 * // In your page component:
 * useBreadcrumbs([{ label: "Home", href: "/" }, { label: "Company Profile" }]);
 *
 * return (
 *   <PageHeaderComposed
 *     title="Company Profile"
 *     description="Overview of our organisation"
 *     showBack
 *   />
 * );
 */
function PageHeaderComposed({
  title,
  description,
  showBack = false,
  actions,
  className,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  showBack?: boolean;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <PageHeader className={className}>
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-2 min-w-0">
          <PageHeaderNav showBack={showBack} />
          <PageHeaderContent>
            <PageHeaderTitle>{title}</PageHeaderTitle>
            {description && (
              <PageHeaderDescription>{description}</PageHeaderDescription>
            )}
          </PageHeaderContent>
        </div>
        {actions && <PageHeaderActions>{actions}</PageHeaderActions>}
      </div>
    </PageHeader>
  );
}

// ---------------------------------------------------------------------------
// Exports
// ---------------------------------------------------------------------------

export {
  PageHeader,
  PageHeaderNav,
  PageHeaderContent,
  PageHeaderTitle,
  PageHeaderDescription,
  PageHeaderActions,
  PageHeaderComposed,
};
