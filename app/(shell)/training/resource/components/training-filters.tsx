import React from "react";
import { X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Department } from "../types";
import { SearchableSelect } from "@/components/shared/searchable-select";

interface TrainingFiltersProps {
  search: string;
  onSearchChange: (search: string) => void;
  status: string;
  onStatusChange: (status: string) => void;
  resourceType: string;
  onResourceTypeChange: (type: string) => void;
  departmentId: string;
  onDepartmentChange: (id: string) => void;
  departments: Department[];
  onClearFilters: () => void;
}

const RESOURCE_TYPE_LABELS: Record<string, string> = {
  google_slide: "Google Slide",
  canva: "Canva",
  google_doc: "Google Doc",
  pdf: "PDF",
  video: "Video",
  other: "Other",
};

const STATUS_LABELS: Record<string, string> = {
  active: "Active",
  inactive: "Inactive",
};

export function TrainingFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  resourceType,
  onResourceTypeChange,
  departmentId,
  onDepartmentChange,
  departments,
  onClearFilters,
}: TrainingFiltersProps) {
  const hasActiveFilters = search !== "" || status !== "" || resourceType !== "" || departmentId !== "";

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex-1 min-w-[200px] max-w-sm">
        <Input
          placeholder="Search materials by title or description..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <div>
        <Select value={resourceType} onValueChange={(val) => onResourceTypeChange(val || "")}>
          <SelectTrigger className="h-8.5! w-fit min-w-[130px]">
            {resourceType && RESOURCE_TYPE_LABELS[resourceType] ? (
              <span className="text-xs text-foreground font-medium">{RESOURCE_TYPE_LABELS[resourceType]}</span>
            ) : (
              <span className="text-xs text-muted-foreground">All Types</span>
            )}
          </SelectTrigger>
          <SelectContent align="end">
            <SelectItem value="">All Types</SelectItem>
            <SelectItem value="google_slide">Google Slide</SelectItem>
            <SelectItem value="canva">Canva</SelectItem>
            <SelectItem value="google_doc">Google Doc</SelectItem>
            <SelectItem value="pdf">PDF</SelectItem>
            <SelectItem value="video">Video</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        {departments.length > 0 && (
          <div className="w-[200px]">
            <SearchableSelect
              options={departments.map((d) => ({ value: String(d.id), label: d.name }))}
              value={departmentId}
              onChange={onDepartmentChange}
              placeholder="All Departments"
              searchPlaceholder="Search departments..."
            />
          </div>
        )}
      </div>

      <div>
        <Select value={status} onValueChange={(val) => onStatusChange(val || "")}>
          <SelectTrigger className="h-8.5! w-fit min-w-[120px]">
            {status && STATUS_LABELS[status] ? (
              <span className="text-xs text-foreground font-medium">{STATUS_LABELS[status]}</span>
            ) : (
              <span className="text-xs text-muted-foreground">All Statuses</span>
            )}
          </SelectTrigger>
          <SelectContent align="end">
            <SelectItem value="">All Statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {hasActiveFilters && (
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onClearFilters} 
          className="h-9 px-3 text-muted-foreground hover:text-foreground cursor-pointer"
        >
          <X className="h-4 w-4 mr-1.5" />
          Clear Filters
        </Button>
      )}
    </div>
  );
}