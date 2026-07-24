import React from "react";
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
  children,
}: TableFiltersProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 pb-4">
      {/* Left side: Search & Custom Filter dropdowns */}
      <div className="flex flex-wrap items-center gap-3 flex-1">
        {onSearchChange && search !== undefined && (
          <div className="min-w-[200px] max-w-sm flex-1">
            <Input
              placeholder={searchPlaceholder}
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className=""
            />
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
            className="px-3 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4 mr-1.5" />
            Clear Filters
          </Button>
        )}
      </div>

      {/* Right side: Items per page selector */}
      {onPerPageChange && perPage !== undefined && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground ml-auto shrink-0 select-none">
          <Select value={String(perPage)} onValueChange={(val) => onPerPageChange(Number(val))}>
            <SelectTrigger size="sm" className=" min-w-[70px]">
              <SelectValue placeholder={String(perPage)} />
            </SelectTrigger>
            <SelectContent align="end">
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
