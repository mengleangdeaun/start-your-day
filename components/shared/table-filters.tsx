"use client";

import React, { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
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

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
      {/* Left side: Search & Custom Filter dropdowns */}
      <div className="flex flex-wrap items-center gap-2 flex-1">
        {onSearchChange && search !== undefined && (
          <div className="relative min-w-[200px] max-w-sm flex-1">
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

        {/* Custom page-specific filters (e.g. status, categories dropdowns) */}
        {children}

        {/* Clear Filters Button */}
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

      {/* Right side: Items per page selector */}
      {onPerPageChange && perPage !== undefined && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground ml-auto shrink-0 select-none">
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
        </div>
      )}
    </div>
  );
}
