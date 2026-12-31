"use client";

import { usePathname, useSearchParams } from "next/navigation";

/** Keeps the choices of a page in its address, so that Back and refresh keep them. Needs a <Suspense> above it. */
export function useAddress() {
  const pathname = usePathname();
  const params = useSearchParams();

  return {
    params,
    /** An empty value takes the choice out of the address */
    change: (changes: Record<string, string | undefined>) => {
      // Not `params`: a search that is still waiting would undo what was chosen after it
      const next = new URLSearchParams(window.location.search);
      for (const [key, value] of Object.entries(changes)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      window.history.replaceState(null, "", next.size ? `?${next}` : pathname);
    },
  };
}
