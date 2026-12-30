"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

/**
 * Root container — full-width with a bottom margin.
 */
function PageHeader({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-2 mb-6", className)}>
      {children}
    </div>
  );
}

/**
 * Optional Back button, in front of the title so that the title stays at its height.
 * Renders nothing when `showBack` is false. A path, such as "/talent/quizzes", always goes to that page.
 */
function PageHeaderNav({
  showBack = false,
  className,
}: {
  showBack?: boolean | string;
  className?: string;
}) {
  const router = useRouter();

  if (!showBack) return null;

  return (
    // As high as one line of the title
    <div className={cn("-ml-2 flex h-10 shrink-0 items-center", className)}>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Back"
        className="text-muted-foreground"
        {...(typeof showBack === "string"
          ? { nativeButton: false, render: <Link href={showBack} /> }
          : { onClick: () => router.back() })}
      >
        <ChevronLeft />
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
        "text-2xl font-semibold text-balance wrap-break-word",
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
    <p className={cn("max-w-prose text-sm text-muted-foreground", className)}>{children}</p>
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
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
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
  showBack?: boolean | string;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <PageHeader className={className}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        {/* self-start: actions on two lines don't push the title down */}
        <div className="flex min-w-0 flex-[1_1_20rem] gap-1 self-start">
          <PageHeaderNav showBack={showBack} />
          <PageHeaderContent className="min-w-0">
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
