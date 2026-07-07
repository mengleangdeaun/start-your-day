import React from "react";
import { X } from "lucide-react";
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

interface CandidateFiltersProps {
  search: string;
  onSearchChange: (search: string) => void;
  status: string;
  onStatusChange: (status: string) => void;
  jobId: string;
  onJobChange: (id: string) => void;
  jobs: any[]; // Using the compact job postings
  onClearFilters: () => void;
}

export function CandidateFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  jobId,
  onJobChange,
  jobs,
  onClearFilters,
}: CandidateFiltersProps) {
  const hasActiveFilters = search !== "" || status !== "" || jobId !== "";

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex-1 min-w-[200px] max-w-sm">
        <Input
          placeholder="Search by candidate name, email, or phone..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <div>
        <Select value={status} onValueChange={(val) => onStatusChange(val || "")}>
          <SelectTrigger className="h-9 w-[160px]">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent align="end">
            <SelectItem value="">All Statuses</SelectItem>
            <SelectItem value="applied">Applied</SelectItem>
            <SelectItem value="shortlisted">Shortlisted</SelectItem>
            <SelectItem value="interviewing">Interviewing</SelectItem>
            <SelectItem value="test_in_progress">Quiz Testing</SelectItem>
            <SelectItem value="test_completed">Quiz Completed</SelectItem>
            <SelectItem value="hired">Hired</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {jobs.length > 0 && (
        <div className="w-[220px]">
          <SearchableSelect
            options={jobs.map((j) => ({ value: String(j.id), label: j.title }))}
            value={jobId}
            onChange={onJobChange}
            placeholder="All Jobs"
            searchPlaceholder="Search jobs..."
          />
        </div>
      )}

      {hasActiveFilters && (
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onClearFilters} 
          className="h-9 px-3 text-muted-foreground hover:text-foreground"
        >
          <X className="h-4 w-4 mr-1.5" />
          Clear Filters
        </Button>
      )}
    </div>
  );
}