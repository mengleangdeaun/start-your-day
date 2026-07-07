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

interface JobFiltersProps {
  search: string;
  onSearchChange: (search: string) => void;
  status: string;
  onStatusChange: (status: string) => void;
  categoryId: string;
  onCategoryChange: (categoryId: string) => void;
  categories: any[];
  onClearFilters: () => void;
}

export function JobFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  categoryId,
  onCategoryChange,
  categories,
  onClearFilters,
}: JobFiltersProps) {
  const hasActiveFilters = search !== "" || status !== "" || categoryId !== "";

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex-1 min-w-[200px]">
        <Input
          placeholder="Search by job title..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <div>
        {categories.length > 0 && (
          <Select value={categoryId} onValueChange={(val) => onCategoryChange(val || "")}>
            <SelectTrigger className="h-9 w-fit max-w-fit">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent className="w-fit" align="end">
              <SelectItem value="">All Categories</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c.id} value={String(c.id)}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      <div>
        <Select value={status} onValueChange={(val) => onStatusChange(val || "")}>
          <SelectTrigger className="h-9 w-fit max-w-fit">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent className="w-fit" align="end">
            <SelectItem value="">All Statuses</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="published">Active</SelectItem>
            <SelectItem value="closed">Closed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {hasActiveFilters && (
        <div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onClearFilters} 
            className="h-9 px-3 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4 mr-1.5" />
            Clear Filters
          </Button>
        </div>
      )}
    </div>
  );
}