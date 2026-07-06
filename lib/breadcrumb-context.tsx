"use client";

import * as React from "react";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface BreadcrumbSegment {
  label: string;
  href?: string;
}

interface BreadcrumbContextValue {
  breadcrumbs: BreadcrumbSegment[];
  setBreadcrumbs: (crumbs: BreadcrumbSegment[]) => void;
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

const BreadcrumbContext = React.createContext<BreadcrumbContextValue>({
  breadcrumbs: [],
  setBreadcrumbs: () => {},
});

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

export function BreadcrumbProvider({ children }: { children: React.ReactNode }) {
  const [breadcrumbs, setBreadcrumbs] = React.useState<BreadcrumbSegment[]>([]);

  const value = React.useMemo(
    () => ({ breadcrumbs, setBreadcrumbs }),
    [breadcrumbs]
  );

  return (
    <BreadcrumbContext.Provider value={value}>
      {children}
    </BreadcrumbContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// Hooks
// ---------------------------------------------------------------------------

/**
 * Call in a page component to declaratively set the breadcrumbs shown in the
 * app header. Pass a stable (memoised) array to avoid unnecessary re-renders.
 *
 * @example
 * useBreadcrumbs([{ label: "Home", href: "/" }, { label: "Company Profile" }]);
 */
export function useBreadcrumbs(crumbs: BreadcrumbSegment[]) {
  const { setBreadcrumbs } = React.useContext(BreadcrumbContext);

  // Stringify for a stable dependency that avoids infinite loops
  const key = JSON.stringify(crumbs);

  React.useEffect(() => {
    setBreadcrumbs(crumbs);
    return () => setBreadcrumbs([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}

/**
 * Read the current breadcrumbs — used by the header to render them.
 */
export function useBreadcrumbsValue(): BreadcrumbSegment[] {
  return React.useContext(BreadcrumbContext).breadcrumbs;
}
