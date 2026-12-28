import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { PaginationPages } from "@/components/shared/pagination-pages";

interface TablePaginationProps {
  currentPage: number;
  lastPage: number;
  total?: number;
  /** What the rows are, in the plural: "candidates" */
  noun: string;
  onPageChange: (page: number) => void;
}

/**
 * Footer of a table panel. Shows nothing when everything fits on one page.
 * Phones have no room for the page numbers, so they get "Previous, Page 1 of 3, Next".
 */
export function TablePagination({
  currentPage,
  lastPage,
  total = 0,
  noun,
  onPageChange,
}: TablePaginationProps) {
  if (lastPage <= 1) return null;

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <span className="text-sm text-muted-foreground tabular-nums max-md:hidden">
        Page {currentPage} of {lastPage} · {total.toLocaleString()} {noun}
      </span>
      <Pagination className="mx-0 md:w-fit">
        <PaginationContent className="max-md:w-full max-md:justify-between">
          <PaginationItem>
            <PaginationPrevious
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="cursor-pointer select-none"
            />
          </PaginationItem>
          <PaginationItem className="text-sm text-muted-foreground tabular-nums md:hidden">
            Page {currentPage} of {lastPage}
          </PaginationItem>
          <PaginationPages
            currentPage={currentPage}
            lastPage={lastPage}
            onPageChange={onPageChange}
          />
          <PaginationItem>
            <PaginationNext
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage === lastPage}
              className="cursor-pointer select-none"
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}
