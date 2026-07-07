import React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";

interface TableLoadingProps {
  /** Number of columns to render in the skeleton. Defaults to 5. */
  columns?: number;
  /** Number of rows to render in the skeleton. Defaults to 5. */
  rows?: number;
}

export function TableLoading({ columns = 5, rows = 5 }: TableLoadingProps) {
  return (
    <div className="relative mt-4 w-full">
      <Table>
        <TableHeader>
          <TableRow>
            {Array.from({ length: columns }).map((_, i) => (
              <TableHead key={i}>
                <Skeleton className="h-4 w-24" />
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: rows }).map((_, rowIndex) => (
            <TableRow key={rowIndex}>
              {Array.from({ length: columns }).map((_, colIndex) => (
                <TableCell key={colIndex}>
                  {/* Randomize width slightly for a more organic look on some columns */}
                  <Skeleton 
                    className={`h-4 w-full ${colIndex === columns - 1 ? 'max-w-[80px] ml-auto' : 'max-w-[80%]'}`} 
                  />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}