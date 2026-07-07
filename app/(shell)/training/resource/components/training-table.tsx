import React from "react";
import { Loader2, BookOpen } from "lucide-react";
import { ActionButton } from "@/components/shared/action-button";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { TrainingResource } from "../types";
import { TableLoading } from "@/components/shared/table-loading";
import { TableEmpty } from "@/components/shared/table-empty";

interface TrainingTableProps {
  resources: TrainingResource[];
  isLoading: boolean;
  isFetching?: boolean;
  onView: (resource: TrainingResource) => void;
  onEdit: (resource: TrainingResource) => void;
  onDelete: (resource: TrainingResource) => void;
}

export function TrainingTable({
  resources,
  isLoading,
  isFetching,
  onView,
  onEdit,
  onDelete,
}: TrainingTableProps) {
  
const formatResourceType = (type: string) => {
  const types: Record<string, string> = {
    google_slide: "Google Slide",
    canva: "Canva",
    google_doc: "Google Doc",
    pdf: "PDF",
    video: "Video",
    other: "Other",
  };
  return types[type] || type;
};

  const getStatusBadge = (status: string) => {
    return status === "active" 
      ? <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-500/10 text-green-600 border border-green-500/25">Active</span>
      : <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground border border-border">Inactive</span>;
  };

if (isLoading && resources.length === 0) {
    // Renders 5 rows and 5 columns of skeleton by default
    return <TableLoading columns={5} rows={5} />;
  }

  if (resources.length === 0) {
    return (
      <TableEmpty 
        icon={BookOpen}
        title="No training materials found"
        description="We couldn't find any resources matching your current search or filter criteria."
      />
    );
  }

  return (
    <div className="relative mt-4">
      {isFetching && !isLoading && (
        <>
          <style>{`
            @keyframes running-light {
              0% { transform: translateX(-100%); }
              100% { transform: translateX(300%); }
            }
          `}</style>
          <div className="absolute inset-x-0 -top-[1px] z-50 h-[2px] overflow-hidden bg-primary/10 rounded-t-lg">
            <div 
              className="h-full w-1/3 bg-primary" 
              style={{ animation: "running-light 1.2s infinite ease-in-out" }} 
            />
          </div>
        </>
      )}

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Title</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Department</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {resources.map((resource) => (
            <TableRow key={resource.id} className={isFetching ? "opacity-70 transition-opacity" : "transition-opacity"}>
              <TableCell className="font-semibold text-foreground max-w-[250px] truncate" title={resource.title}>
                {resource.title}
              </TableCell>
              <TableCell className="font-medium text-xs">
                {formatResourceType(resource.resource_type)}
              </TableCell>
              <TableCell>{resource.department?.name || "General / All"}</TableCell>
              <TableCell>{getStatusBadge(resource.status)}</TableCell>
              <TableCell className="text-right">
                <div className="flex items-center justify-end gap-1.5">
                  <ActionButton 
                    actionType="view" 
                    tooltip="View Material" 
                    onClick={() => onView(resource)} 
                  />
                  <ActionButton 
                    actionType="edit" 
                    tooltip="Edit Metadata" 
                    onClick={() => onEdit(resource)} 
                  />
                  <ActionButton 
                    actionType="delete" 
                    tooltip="Delete Material" 
                    onClick={() => onDelete(resource)} 
                  />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}