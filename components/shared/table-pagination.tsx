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

/** Footer of a table panel. Shows nothing when everything fits on one page. */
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
      <span className="text-sm text-muted-foreground tabular-nums">
        Page {currentPage} of {lastPage} · {total.toLocaleString()} {noun}
      </span>
      <Pagination className="mx-0 w-fit">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="cursor-pointer select-none"
            />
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
