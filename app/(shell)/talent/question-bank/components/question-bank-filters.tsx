import React from "react";
import { X, Upload } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { SearchableSelect } from "@/components/shared/searchable-select";

interface QuestionBankFiltersProps {
  search: string;
  onSearchChange: (search: string) => void;
  category: string;
  onCategoryChange: (val: string) => void;
  tag: string;
  onTagChange: (val: string) => void;
  difficulty: string;
  onDifficultyChange: (val: string) => void;
  categories: string[];
  tagsList: string[];
  onClearFilters: () => void;
  onOpenImport: () => void;
}

export function QuestionBankFilters({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  tag,
  onTagChange,
  difficulty,
  onDifficultyChange,
  categories,
  tagsList,
  onClearFilters,
  onOpenImport,
}: QuestionBankFiltersProps) {
  const hasActiveFilters = search !== "" || category !== "" || tag !== "" || difficulty !== "";

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 w-full">
      <div className="flex flex-wrap items-center gap-3 flex-1">
        <div className="flex-1 min-w-[200px] max-w-sm">
          <Input
            placeholder="Search questions..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        {categories.length > 0 && (
          <div className="w-[180px]">
            <SearchableSelect
              options={categories.map((c) => ({ value: c, label: c }))}
              value={category}
              onChange={onCategoryChange}
              placeholder="All Categories"
              searchPlaceholder="Search categories..."
            />
          </div>
        )}

        {tagsList.length > 0 && (
          <div className="w-[180px]">
            <SearchableSelect
              options={tagsList.map((t) => ({ value: t, label: t }))}
              value={tag}
              onChange={onTagChange}
              placeholder="All Tags"
              searchPlaceholder="Search tags..."
            />
          </div>
        )}

        <div>
          <Select value={difficulty} onValueChange={(val) => onDifficultyChange(val || "")}>
            <SelectTrigger className="h-9 w-[140px]">
              <SelectValue placeholder="All Difficulties" />
            </SelectTrigger>
            <SelectContent align="end">
              <SelectItem value="">All Difficulties</SelectItem>
              <SelectItem value="easy">Easy</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="hard">Hard</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {hasActiveFilters && (
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onClearFilters} 
            className="h-9 px-3 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4 mr-1.5" />
            Clear
          </Button>
        )}
      </div>

      <div className="flex-shrink-0">
        <Button variant="secondary" onClick={onOpenImport}>
          <Upload className="h-4 w-4 mr-2" />
          Import Google Form
        </Button>
      </div>
    </div>
  );
}