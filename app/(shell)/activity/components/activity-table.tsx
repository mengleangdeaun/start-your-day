import React from "react";
import { ClipboardList } from "lucide-react";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  stickyActionsClass,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { TableLoading } from "@/components/shared/table-loading";
import { TableEmpty } from "@/components/shared/table-empty";
import { ActionButton } from "@/components/shared/action-button";
import { EmployeeAvatar } from "@/components/shared/employee-avatar";
import { cn } from "@/lib/utils";
import { HrActivity, activityStatusConfig, formatSubmittedAt, getPhotos } from "../types";
import { ActivityPhoto } from "./activity-photo";

interface ActivityTableProps {
  activities: HrActivity[];
  isLoading: boolean;
  isFetching?: boolean;
  page: number;
  perPage: number;
  onReview: (activity: HrActivity) => void;
  onDelete: (activity: HrActivity) => void;
}

export function ActivityTable({
  activities,
  isLoading,
  isFetching,
  page,
  perPage,
  onReview,
  onDelete,
}: ActivityTableProps) {
  if (isLoading) {
    return <TableLoading columns={7} rows={5} />;
  }

  if (activities.length === 0) {
    return (
      <TableEmpty
        icon={ClipboardList}
        title="No activity found"
        description="Only the dates chosen above are searched. Choose a longer period to look further back."
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-12">#</TableHead>
          <TableHead>Employee</TableHead>
          <TableHead>Photos</TableHead>
          <TableHead>Activity</TableHead>
          <TableHead>Location</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className={cn("text-right", stickyActionsClass)}>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {activities.map((activity, index) => {
          const { employee } = activity;
          const status = activityStatusConfig[activity.status];
          const photos = getPhotos(activity);
          const details = [
            employee?.employee_id,
            employee?.designation?.name,
            employee?.branch?.name,
          ]
            .filter(Boolean)
            .join(" · ");

          return (
            <TableRow key={activity.id} className={cn("tabular-nums", isFetching && "opacity-70")}>
              <TableCell className="text-muted-foreground">
                {(page - 1) * perPage + index + 1}
              </TableCell>
              <TableCell className="max-w-72">
                <div className="flex items-center gap-2.5">
                  <EmployeeAvatar name={employee?.full_name} src={employee?.profile_image_url} />
                  <div className="min-w-0">
                    <div className="truncate font-medium" title={employee?.full_name}>
                      {employee?.full_name || "Unknown employee"}
                    </div>
                    <div className="truncate text-xs text-muted-foreground" title={details}>
                      {details}
                    </div>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onReview(activity)}
                    aria-label={`Photos of ${employee?.full_name || "this activity"}`}
                    className="size-10 shrink-0 overflow-hidden rounded-lg bg-muted pointer-coarse:size-11"
                  >
                    <ActivityPhoto src={photos[0]} alt="" className="object-cover" />
                  </button>
                  {photos.length > 1 && (
                    <span className="text-xs text-muted-foreground">+{photos.length - 1}</span>
                  )}
                </div>
              </TableCell>
              <TableCell className="max-w-56">
                <div className="truncate" title={activity.activity_type}>
                  {activity.activity_type || "—"}
                </div>
                <div className="text-xs text-muted-foreground">
                  {formatSubmittedAt(activity.submitted_at)}
                </div>
              </TableCell>
              <TableCell className="max-w-56 truncate" title={activity.location_name}>
                {activity.location_name || "—"}
              </TableCell>
              <TableCell>
                <Badge variant={status?.variant ?? "secondary"}>
                  {status?.label ?? activity.status}
                </Badge>
              </TableCell>
              <TableCell className={stickyActionsClass}>
                <div className="flex items-center justify-end gap-1">
                  <ActionButton
                    actionType="view"
                    tooltip="Review"
                    onClick={() => onReview(activity)}
                  />
                  <ActionButton actionType="delete" onClick={() => onDelete(activity)} />
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
