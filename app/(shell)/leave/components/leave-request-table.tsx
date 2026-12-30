import React from "react";
import { CalendarDays } from "lucide-react";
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
import { ActionButton } from "@/components/shared/action-button";
import { TableEmpty } from "@/components/shared/table-empty";
import { TableLoading } from "@/components/shared/table-loading";
import { cn } from "@/lib/utils";
import {
  LeaveRequest,
  formatDuration,
  formatLeaveDates,
  formatMoment,
  leaveStatusConfig,
} from "../leave";
import { EmployeeCell } from "@/components/shared/employee-cell";

interface LeaveRequestTableProps {
  requests: LeaveRequest[];
  isLoading: boolean;
  isFetching: boolean;
  page: number;
  perPage: number;
  canReview: boolean;
  onOpen: (request: LeaveRequest) => void;
  onDelete: (request: LeaveRequest) => void;
}

export function LeaveRequestTable({
  requests,
  isLoading,
  isFetching,
  page,
  perPage,
  canReview,
  onOpen,
  onDelete,
}: LeaveRequestTableProps) {
  if (isLoading) return <TableLoading columns={7} rows={5} />;

  if (requests.length === 0) {
    return (
      <TableEmpty
        icon={CalendarDays}
        title="No leave requests found"
        description="Choose another status or other dates to see more requests."
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-12">#</TableHead>
          <TableHead>Employee</TableHead>
          <TableHead>Leave</TableHead>
          <TableHead>Dates</TableHead>
          <TableHead>Requested</TableHead>
          <TableHead>Status</TableHead>
          <TableHead className={cn("text-right", stickyActionsClass)}>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {requests.map((request, index) => {
          const status = leaveStatusConfig[request.status];

          return (
            <TableRow key={request.id} className={cn("tabular-nums", isFetching && "opacity-70")}>
              <TableCell className="text-muted-foreground">
                {(page - 1) * perPage + index + 1}
              </TableCell>
              <EmployeeCell employee={request.employee} />
              <TableCell>{request.leave_type?.name || "—"}</TableCell>
              <TableCell>
                <div>{formatLeaveDates(request)}</div>
                <div className="text-xs text-muted-foreground">{formatDuration(request)}</div>
              </TableCell>
              <TableCell className="text-muted-foreground">{formatMoment(request.created_at)}</TableCell>
              <TableCell>
                <Badge variant={status?.variant ?? "secondary"}>
                  {status?.label ?? request.status}
                </Badge>
              </TableCell>
              <TableCell className={stickyActionsClass}>
                <div className="flex items-center justify-end gap-1">
                  <ActionButton
                    actionType="view"
                    tooltip={canReview && request.status === "pending" ? "Review" : undefined}
                    onClick={() => onOpen(request)}
                  />
                  {/* The CRM keeps approved leave, because its days are already taken */}
                  {canReview && request.status !== "approved" && (
                    <ActionButton actionType="delete" onClick={() => onDelete(request)} />
                  )}
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
