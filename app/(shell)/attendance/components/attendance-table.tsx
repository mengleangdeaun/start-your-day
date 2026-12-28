import React from "react";
import { Calendar } from "lucide-react";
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
import { ActionButton } from "@/components/shared/action-button";
import { EmployeeAvatar } from "@/components/shared/employee-avatar";
import { cn } from "@/lib/utils";
import { AttendanceRecord, formatTime, getOutStatus } from "../types";
import { AttendanceStatusBadge } from "./attendance-status-badge";

interface AttendanceTableProps {
  records: AttendanceRecord[];
  isLoading: boolean;
  isFetching?: boolean;
  page: number;
  perPage: number;
  onViewDetails: (record: AttendanceRecord) => void;
  /** Left out for people who may only look */
  onDelete?: (record: AttendanceRecord) => void;
}

export function AttendanceTable({
  records,
  isLoading,
  isFetching,
  page,
  perPage,
  onViewDetails,
  onDelete,
}: AttendanceTableProps) {
  if (isLoading) {
    return <TableLoading columns={11} rows={5} />;
  }

  if (records.length === 0) {
    return (
      <TableEmpty
        icon={Calendar}
        title="No attendance records found"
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
          <TableHead>Date</TableHead>
          <TableHead>S1 in</TableHead>
          <TableHead>S1 out</TableHead>
          <TableHead>S2 in</TableHead>
          <TableHead>S2 out</TableHead>
          <TableHead>Hours</TableHead>
          <TableHead>Clock-in</TableHead>
          <TableHead>Clock-out</TableHead>
          <TableHead className={cn("text-right", stickyActionsClass)}>Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {records.map((record, index) => (
          <TableRow key={record.id} className={cn("tabular-nums", isFetching && "opacity-70")}>
            <TableCell className="text-muted-foreground">
              {(page - 1) * perPage + index + 1}
            </TableCell>
            <TableCell className="max-w-56">
              <div className="flex items-center gap-2.5">
                <EmployeeAvatar
                  name={record.employee?.full_name}
                  src={record.employee?.profile_image_url}
                />
                <div className="min-w-0">
                  <div className="truncate font-medium" title={record.employee?.full_name}>
                    {record.employee?.full_name || "Unknown employee"}
                  </div>
                  <div className="truncate text-xs text-muted-foreground">
                    {record.employee?.employee_id || "—"}
                  </div>
                </div>
              </div>
            </TableCell>
            <TableCell>{record.date}</TableCell>
            <TableCell>{formatTime(record.check_in)}</TableCell>
            <TableCell>{formatTime(record.session_1_out_time)}</TableCell>
            <TableCell>{formatTime(record.session_2_in_time)}</TableCell>
            <TableCell>{formatTime(record.check_out)}</TableCell>
            <TableCell>{record.total_hours ?? "—"}</TableCell>
            <TableCell>
              <AttendanceStatusBadge status={record.in_status} />
            </TableCell>
            <TableCell>
              <AttendanceStatusBadge status={getOutStatus(record)} />
            </TableCell>
            <TableCell className={stickyActionsClass}>
              <div className="flex items-center justify-end gap-1">
                <ActionButton actionType="view" onClick={() => onViewDetails(record)} />
                {onDelete && <ActionButton actionType="delete" onClick={() => onDelete(record)} />}
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
