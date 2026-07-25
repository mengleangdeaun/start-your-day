"use client";

import React from "react";
import { Clock, Calendar } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { TableLoading } from "@/components/shared/table-loading";
import { TableEmpty } from "@/components/shared/table-empty";
import { ActionButton } from "@/components/shared/action-button";
import { AttendanceRecord } from "../types";
import { AttendanceStatusBadge } from "./attendance-status-badge";

interface AttendanceTableProps {
  records: AttendanceRecord[];
  isLoading: boolean;
  isFetching?: boolean;
  onViewDetails: (record: AttendanceRecord) => void;
  onDelete: (record: AttendanceRecord) => void;
}

export function AttendanceTable({
  records,
  isLoading,
  isFetching,
  onViewDetails,
  onDelete,
}: AttendanceTableProps) {
  const formatTime = (isoString?: string | null) => {
    if (!isoString) return "—";
    try {
      const d = new Date(isoString);
      if (isNaN(d.getTime())) return isoString;
      return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    } catch {
      return isoString;
    }
  };

  const getInitials = (name?: string) => {
    if (!name) return "EMP";
    return name
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  if (isLoading && records.length === 0) {
    return <TableLoading columns={11} rows={5} />;
  }

  if (records.length === 0) {
    return (
      <TableEmpty
        icon={Calendar}
        title="No attendance records found"
        description="No attendance logs matching your filter criteria."
      />
    );
  }

  return (
    <div className="relative mt-4">
      {/* Running Light for background fetching indication */}
      {isFetching && !isLoading && (
        <>
          <style>{`
            @keyframes running-light {
              0% { transform: translateX(-100%); }
              100% { transform: translateX(300%); }
            }
          `}</style>
          <div className="absolute inset-x-0 -top-[1px] z-50 h-[2px] overflow-hidden bg-primary/10">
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
            <TableHead className="w-12">#</TableHead>
            <TableHead>Employee</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>S1 In</TableHead>
            <TableHead>S1 Out</TableHead>
            <TableHead>S2 In</TableHead>
            <TableHead>S2 Out</TableHead>
            <TableHead>Total Hours</TableHead>
            <TableHead>In Status</TableHead>
            <TableHead>Out Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {records.map((record, index) => {
            const empName = record.employee?.full_name || "Unknown Staff";
            const empId = record.employee?.employee_id || "—";
            const avatarUrl = record.employee?.profile_image_url || undefined;

            return (
              <TableRow
                key={record.id}
                className={isFetching ? "opacity-70 transition-opacity" : "transition-opacity"}
              >
                <TableCell className="font-mono text-muted-foreground text-xs">{index + 1}</TableCell>
                
                {/* Employee Profile */}
                <TableCell>
                  <div className="flex items-center gap-2.5">
                    <Avatar className="h-8 w-8 border border-primary/20 shrink-0">
                      <AvatarImage src={avatarUrl} alt={empName} />
                      <AvatarFallback className="text-[11px] font-bold bg-primary/10 text-primary">
                        {getInitials(empName)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col min-w-0">
                      <span
                        className="font-semibold text-foreground text-xs truncate hover:text-primary transition-colors cursor-pointer"
                        onClick={() => onViewDetails(record)}
                      >
                        {empName}
                      </span>
                      <span className="text-[11px] font-mono text-muted-foreground">
                        {empId}
                      </span>
                    </div>
                  </div>
                </TableCell>

                {/* Date */}
                <TableCell className="text-xs font-medium whitespace-nowrap">
                  {record.date}
                </TableCell>

                {/* Timestamps */}
                <TableCell className="text-xs font-mono">
                  {formatTime(record.check_in)}
                </TableCell>

                <TableCell className="text-xs font-mono text-muted-foreground">
                  {formatTime(record.session_1_out_time)}
                </TableCell>

                <TableCell className="text-xs font-mono text-muted-foreground">
                  {formatTime(record.session_2_in_time)}
                </TableCell>

                <TableCell className="text-xs font-mono">
                  {formatTime(record.check_out)}
                </TableCell>

                {/* Total Hours */}
                <TableCell className="text-xs font-medium whitespace-nowrap">
                  {record.total_hours !== null && record.total_hours !== undefined ? (
                    <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-mono">
                      <Clock className="h-3 w-3 shrink-0" />
                      {record.total_hours} hrs
                    </span>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </TableCell>

                {/* Status Badges */}
                <TableCell>
                  <AttendanceStatusBadge status={record.in_status} />
                </TableCell>

                <TableCell>
                  <AttendanceStatusBadge status={record.out_status} />
                </TableCell>

                {/* Action Buttons */}
                <TableCell className="text-right whitespace-nowrap">
                  <div className="flex items-center justify-end gap-1">
                    <ActionButton
                      actionType="view"
                      tooltip="View log details"
                      onClick={() => onViewDetails(record)}
                    />
                    <ActionButton
                      actionType="delete"
                      tooltip="Delete attendance record"
                      onClick={() => onDelete(record)}
                    />
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
