"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Clock, MapPin, Shield, Calendar, CheckCircle } from "lucide-react";
import { AttendanceRecord } from "../types";
import { AttendanceStatusBadge } from "./attendance-status-badge";

interface AttendanceDetailsDialogProps {
  record: AttendanceRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AttendanceDetailsDialog({
  record,
  open,
  onOpenChange,
}: AttendanceDetailsDialogProps) {
  if (!record) return null;

  const empName = record.employee?.full_name || "Employee";
  const empId = record.employee?.employee_id || "-";
  const avatarUrl = record.employee?.profile_image_url || undefined;
  const shiftConfig = record.shift_config || {};
  const policyConfig = record.policy_config || {};

  const formatTime = (isoString?: string | null) => {
    if (!isoString) return "Not recorded";
    try {
      const d = new Date(isoString);
      if (isNaN(d.getTime())) return isoString;
      return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl! w-full max-h-[90vh] overflow-y-auto p-6">
        {/* Header */}
        <DialogHeader className="space-y-3 pb-4 border-b border-border">
          <div className="flex items-center gap-4">
            <Avatar className="h-11 w-11 border border-border shrink-0">
              <AvatarImage src={avatarUrl} alt={empName} />
              <AvatarFallback className="font-bold text-xs bg-primary/10 text-primary">
                {getInitials(empName)}
              </AvatarFallback>
            </Avatar>

            <div className="flex flex-col">
              <DialogTitle className="text-base font-semibold text-foreground">
                {empName}
              </DialogTitle>
              <DialogDescription className="text-xs font-mono text-muted-foreground flex items-center gap-2">
                <span>{empId}</span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {record.date}
                </span>
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* 2-Column Main Content Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          {/* Left Column: Status Summary & Clocking Timestamps */}
          <div className="space-y-5">
            {/* Status & Work Hours Summary */}
            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Overview & Statuses
              </h4>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 bg-muted/30 border border-border flex flex-col gap-1">
                  <span className="text-[11px] font-semibold text-muted-foreground uppercase">Clock In Status</span>
                  <AttendanceStatusBadge status={record.in_status} />
                </div>

                <div className="p-3 bg-muted/30 border border-border flex flex-col gap-1">
                  <span className="text-[11px] font-semibold text-muted-foreground uppercase">Clock Out Status</span>
                  <AttendanceStatusBadge status={record.out_status} />
                </div>

                <div className="p-3 bg-muted/30 border border-border flex flex-col gap-1">
                  <span className="text-[11px] font-semibold text-muted-foreground uppercase">Total Work Hours</span>
                  <span className="text-xs font-semibold text-foreground">
                    {record.total_hours !== null && record.total_hours !== undefined ? `${record.total_hours} hrs` : "-"}
                  </span>
                </div>

                <div className="p-3 bg-muted/30 border border-border flex flex-col gap-1">
                  <span className="text-[11px] font-semibold text-muted-foreground uppercase">Record Status</span>
                  <span className="text-xs font-medium capitalize text-foreground">
                    {record.status || "Present"}
                  </span>
                </div>
              </div>
            </div>

            {/* Session Clocking Timestamps */}
            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-primary" />
                Session Clocking Timestamps
              </h4>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 border border-border bg-card space-y-1">
                  <span className="text-[11px] font-medium text-muted-foreground">S1 Clock In</span>
                  <p className="text-xs font-semibold font-mono text-foreground">{formatTime(record.check_in)}</p>
                  {record.late_minutes ? (
                    <p className="text-[11px] text-rose-600 dark:text-rose-400">Late: {record.late_minutes} min</p>
                  ) : null}
                </div>

                <div className="p-3 border border-border bg-card space-y-1">
                  <span className="text-[11px] font-medium text-muted-foreground">S1 Clock Out</span>
                  <p className="text-xs font-semibold font-mono text-foreground">{formatTime(record.session_1_out_time)}</p>
                </div>

                <div className="p-3 border border-border bg-card space-y-1">
                  <span className="text-[11px] font-medium text-muted-foreground">S2 Clock In</span>
                  <p className="text-xs font-semibold font-mono text-foreground">{formatTime(record.session_2_in_time)}</p>
                </div>

                <div className="p-3 border border-border bg-card space-y-1">
                  <span className="text-[11px] font-medium text-muted-foreground">S2 Clock Out</span>
                  <p className="text-xs font-semibold font-mono text-foreground">{formatTime(record.check_out)}</p>
                  {record.early_departure_minutes ? (
                    <p className="text-[11px] text-orange-600 dark:text-orange-400">Early: {record.early_departure_minutes} min</p>
                  ) : null}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Shift & Policy Snapshots + Geolocation Locations */}
          <div className="space-y-5">
            {/* Shift Config Snapshot */}
            <div className="p-3.5 border border-border bg-muted/20 space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5 text-primary" />
                Shift Config Snapshot
              </h4>
              <ul className="text-xs space-y-1 text-muted-foreground">
                <li className="flex justify-between">
                  <span>Shift Type:</span>
                  <strong className="text-foreground capitalize">{shiftConfig.day_shift_type || "Regular"}</strong>
                </li>
                <li className="flex justify-between">
                  <span>Session 1 Target:</span>
                  <strong className="text-foreground">{shiftConfig.session_1_start || "08:00"} - {shiftConfig.session_1_end || "12:00"}</strong>
                </li>
                <li className="flex justify-between">
                  <span>Session 2 Target:</span>
                  <strong className="text-foreground">{shiftConfig.session_2_start || "13:00"} - {shiftConfig.session_2_end || "17:00"}</strong>
                </li>
              </ul>
            </div>

            {/* Policy Tolerances Snapshot */}
            <div className="p-3.5 border border-border bg-muted/20 space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <CheckCircle className="h-3.5 w-3.5 text-primary" />
                Policy Tolerances Snapshot
              </h4>
              <ul className="text-xs space-y-1 text-muted-foreground">
                <li className="flex justify-between">
                  <span>Policy Name:</span>
                  <strong className="text-foreground">{policyConfig.name || "Default Policy"}</strong>
                </li>
                <li className="flex justify-between">
                  <span>Late Tolerance:</span>
                  <strong className="text-foreground">{policyConfig.late_tolerance_minutes ?? 15} mins</strong>
                </li>
                <li className="flex justify-between">
                  <span>Early Departure Tolerance:</span>
                  <strong className="text-foreground">{policyConfig.early_departure_tolerance_minutes ?? 10} mins</strong>
                </li>
              </ul>
            </div>

            {/* Geolocation Locations */}
            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-primary" />
                Geolocation Locations
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="p-3 border border-border bg-card">
                  <span className="text-[11px] font-semibold text-muted-foreground">Clock In Location</span>
                  <p className="font-medium mt-1 text-foreground">{record.clock_in_location || "Standard office"}</p>
                </div>

                <div className="p-3 border border-border bg-card">
                  <span className="text-[11px] font-semibold text-muted-foreground">Clock Out Location</span>
                  <p className="font-medium mt-1 text-foreground">{record.clock_out_location || "Standard office"}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
