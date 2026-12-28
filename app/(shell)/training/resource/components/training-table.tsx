import React from "react";
import { BookOpen } from "lucide-react";
import { ActionButton } from "@/components/shared/action-button";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  stickyActionsClass,
} from "@/components/ui/table";
import { TableLoading } from "@/components/shared/table-loading";
import { TableEmpty } from "@/components/shared/table-empty";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { TrainingResource, resourceTypeLabels } from "../types";

interface TrainingTableProps {
  resources: TrainingResource[];
  isLoading: boolean;
  isFetching?: boolean;
  canManage: boolean;
  onView: (resource: TrainingResource) => void;
  onEdit: (resource: TrainingResource) => void;
  onDelete: (resource: TrainingResource) => void;
}

export function TrainingTable({
  resources,
  isLoading,
  isFetching,
  canManage,
  onView,
  onEdit,
  onDelete,
}: TrainingTableProps) {
  if (isLoading) {
    return <TableLoading columns={5} rows={5} />;
  }

  if (resources.length === 0) {
    return (
      <TableEmpty
        icon={BookOpen}
        title="No training materials found"
        description="No material matches your search or filters."
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Title</TableHead>
          <TableHead>Type</TableHead>
          <TableHead>Department</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className={cn("text-right", stickyActionsClass)}>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {resources.map((resource) => (
          <TableRow key={resource.id} className={cn(isFetching && "opacity-70")}>
            <TableCell className="max-w-96">
              <div className="truncate font-medium" title={resource.title}>
                {resource.title}
              </div>
              {resource.description && (
                <div
                  className="truncate text-xs text-muted-foreground"
                  title={resource.description}
                >
                  {resource.description}
                </div>
              )}
            </TableCell>
            <TableCell>{resourceTypeLabels[resource.resource_type] ?? resource.resource_type}</TableCell>
            <TableCell>{resource.department?.name || "All departments"}</TableCell>
            <TableCell>
              <Badge variant={resource.status === "active" ? "success" : "secondary"}>
                {resource.status === "active" ? "Active" : "Inactive"}
              </Badge>
            </TableCell>
            <TableCell className={stickyActionsClass}>
              <div className="flex items-center justify-end gap-1">
                <ActionButton
                  actionType="view"
                  tooltip="Open material"
                  onClick={() => onView(resource)}
                />
                {canManage && (
                  <>
                    <ActionButton actionType="edit" onClick={() => onEdit(resource)} />
                    <ActionButton actionType="delete" onClick={() => onDelete(resource)} />
                  </>
                )}
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
