"use client";

import {
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
} from "@/components/ui/pagination";

interface PaginationPagesProps {
  currentPage: number;
  lastPage: number;
  onPageChange: (page: number) => void;
  /** How many page numbers to show around the current page. Default 1 (shows current ± 1). */
  siblingCount?: number;
}

/**
 * Renders a smart, windowed set of page-number buttons with ellipsis.
 *
 * Pattern (siblingCount=1):
 *   1  2  ...  7  [8]  9  ...  99  100
 *
 * Always shows:
 *   - First `boundaryCount` pages (1, 2)
 *   - Last `boundaryCount` pages (last-1, last)
 *   - Current page ± siblingCount
 *   - Ellipsis where gaps exist
 */
export function PaginationPages({
  currentPage,
  lastPage,
  onPageChange,
  siblingCount = 1,
}: PaginationPagesProps) {
  const boundaryCount = 1;

  /** Build the sorted, de-duped set of page numbers to show */
  const range = (start: number, end: number) =>
    Array.from({ length: end - start + 1 }, (_, i) => start + i);

  const startPages = range(1, Math.min(boundaryCount, lastPage));
  const endPages = range(Math.max(lastPage - boundaryCount + 1, boundaryCount + 1), lastPage);

  const siblingsStart = Math.max(
    Math.min(
      currentPage - siblingCount,
      lastPage - boundaryCount - siblingCount * 2 - 1
    ),
    boundaryCount + 2
  );
  const siblingsEnd = Math.min(
    Math.max(
      currentPage + siblingCount,
      boundaryCount + siblingCount * 2 + 2
    ),
    endPages.length > 0 ? endPages[0] - 2 : lastPage - 1
  );

  // Decide what to render between start boundary and sibling window
  const showStartEllipsis = siblingsStart > boundaryCount + 2;
  const showStartCollapse = siblingsStart === boundaryCount + 2;

  // Decide what to render between sibling window and end boundary
  const showEndEllipsis = siblingsEnd < lastPage - boundaryCount - 1;
  const showEndCollapse = siblingsEnd === lastPage - boundaryCount - 1;

  const items: (number | "start-ellipsis" | "end-ellipsis")[] = [
    ...startPages,
    // Gap before sibling window
    ...(showStartEllipsis
      ? ["start-ellipsis" as const]
      : showStartCollapse
      ? [boundaryCount + 1]
      : []),
    // Sibling window
    ...range(siblingsStart, siblingsEnd),
    // Gap after sibling window
    ...(showEndEllipsis
      ? ["end-ellipsis" as const]
      : showEndCollapse
      ? [lastPage - boundaryCount]
      : []),
    ...endPages,
  ];

  // De-duplicate (edge case when ranges overlap)
  const seen = new Set<number | string>();
  const dedupedItems = items.filter((item) => {
    if (seen.has(item)) return false;
    seen.add(item);
    return true;
  });

  return (
    <>
      {dedupedItems.map((item, idx) =>
        item === "start-ellipsis" || item === "end-ellipsis" ? (
          <PaginationItem key={item} className="max-md:hidden">
            <PaginationEllipsis />
          </PaginationItem>
        ) : (
          <PaginationItem key={item} className="max-md:hidden">
            <PaginationLink
              isActive={currentPage === item}
              onClick={() => onPageChange(item as number)}
              className="cursor-pointer select-none"
            >
              {item}
            </PaginationLink>
          </PaginationItem>
        )
      )}
    </>
  );
}
