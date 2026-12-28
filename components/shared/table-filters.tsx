"use client";

import React, { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SlidersHorizontal, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

interface TableFiltersProps {
  search?: string;
  onSearchChange?: (val: string) => void;
  searchPlaceholder?: string;
  hasActiveFilters?: boolean;
  onClearFilters?: () => void;
  perPage?: number;
  onPerPageChange?: (val: number) => void;
  perPageOptions?: number[];
  /** Debounce delay in ms before firing onSearchChange. Default: 350ms */
  debounceMs?: number;
  children?: React.ReactNode;
}

export function TableFilters({
  search,
  onSearchChange,
  searchPlaceholder = "Search...",
  hasActiveFilters = false,
  onClearFilters,
  perPage,
  onPerPageChange,
  perPageOptions = [10, 20, 50, 100],
  debounceMs = 350,
  children,
}: TableFiltersProps) {
  // Internal local value so the input feels instant while debouncing the API call
  const [localSearch, setLocalSearch] = useState(search ?? "");
  const [sheetOpen, setSheetOpen] = useState(false);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync local value when the parent prop changes (e.g. "Clear Filters" resets search to "").
  // Storing prevSearch in state (not a ref) lets React handle the update during render
  // without triggering a cascading useEffect or mutating a ref during render.
  const [prevSearch, setPrevSearch] = useState(search);
  if (prevSearch !== search) {
    setPrevSearch(search);
    setLocalSearch(search ?? "");
  }

  const handleInputChange = (val: string) => {
    setLocalSearch(val);

    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      onSearchChange?.(val);
    }, debounceMs);
  };

  const handleClearSearch = () => {
    setLocalSearch("");
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    onSearchChange?.("");
  };

  // Clean up timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, []);

  const rowsPerPage = onPerPageChange && perPage !== undefined && (
    <Select value={String(perPage)} onValueChange={(val) => onPerPageChange(Number(val))}>
      <SelectTrigger className="min-w-18" aria-label="Rows per page">
        <SelectValue placeholder={String(perPage)} />
      </SelectTrigger>
      <SelectContent align="end" side="bottom" className="min-w-18">
        {perPageOptions.map((opt) => (
          <SelectItem key={opt} value={String(opt)}>
            {opt}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  return (
    <div className="flex items-center justify-between gap-2 pb-4 md:flex-wrap md:gap-3">
      {/* Left side: Search & Custom Filter dropdowns */}
      <div className="flex min-w-0 flex-1 items-center gap-2 md:flex-wrap">
        {onSearchChange && search !== undefined && (
          <div className="relative min-w-0 flex-1 md:max-w-sm md:min-w-[200px]">
            <Input
              className="pr-8"
              aria-label={searchPlaceholder}
              placeholder={searchPlaceholder}
              value={localSearch}
              onChange={(e) => handleInputChange(e.target.value)}
            />
            {localSearch && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        )}

        {/* Page-specific filters (e.g. status). Phones get them in a sheet instead. */}
        <div className="hidden md:contents">
          {children}

          {hasActiveFilters && onClearFilters && (
            <Button
              variant="ghost"
              size="default"
              onClick={onClearFilters}
              className="text-muted-foreground"
            >
              <X />
              Clear filters
            </Button>
          )}
        </div>
      </div>

      {/* Right side: Items per page selector. With no other filter, phones show it here too. */}
      {rowsPerPage && (
        <div className={cn("shrink-0", children && "hidden md:block")}>{rowsPerPage}</div>
      )}

      {children && (
        <>
          <Button
            variant="outline"
            className="shrink-0 md:hidden"
            onClick={() => setSheetOpen(true)}
          >
            <SlidersHorizontal />
            Filters
            {hasActiveFilters && (
              <span className="size-2 rounded-full bg-primary">
                <span className="sr-only">(on)</span>
              </span>
            )}
          </Button>

          <Dialog open={sheetOpen} onOpenChange={setSheetOpen}>
            <DialogContent className="flex max-h-[90svh] flex-col gap-0 p-0">
              <DialogHeader className="p-5 pr-12 pb-0">
                <DialogTitle>Filters</DialogTitle>
              </DialogHeader>
              <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-5 *:w-full!">
                {children}
                {rowsPerPage && (
                  <div className="flex items-center justify-between gap-3">
                    Rows per page
                    {rowsPerPage}
                  </div>
                )}
              </div>
              <DialogFooter className="flex-row border-t px-5 py-4 *:flex-1">
                {onClearFilters && (
                  <Button variant="outline" onClick={onClearFilters} disabled={!hasActiveFilters}>
                    Clear filters
                  </Button>
                )}
                <Button onClick={() => setSheetOpen(false)}>Show results</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </>
      )}
    </div>
  );
}
