import React from "react";
import { X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface QuizFiltersProps {
  search: string;
  onSearchChange: (search: string) => void;
  onClearFilters: () => void;
}

export function QuizFilters({
  search,
  onSearchChange,
  onClearFilters,
}: QuizFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex-1 min-w-[200px] max-w-sm">
        <Input
          placeholder="Search quizzes by title or description..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      {search !== "" && (
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onClearFilters} 
          className="h-9 px-3 text-muted-foreground hover:text-foreground"
        >
          <X className="h-4 w-4 mr-1.5" />
          Clear Filter
        </Button>
      )}
    </div>
  );
}