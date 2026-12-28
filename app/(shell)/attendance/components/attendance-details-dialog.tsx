import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { EmployeeAvatar } from "@/components/shared/employee-avatar";
import { AttendanceRecord, formatTime, getOutStatus } from "../types";
import { AttendanceStatusBadge } from "./attendance-status-badge";

interface AttendanceDetailsDialogProps {
  record: AttendanceRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type Fact = [label: string, value: React.ReactNode];

function Facts({ title, facts }: { title: string; facts: Fact[] }) {
  return (
    <section className="space-y-2">
      <h3 className="text-base font-semibold">{title}</h3>
      <dl className="grid grid-cols-2 gap-4 rounded-lg bg-muted p-4 tabular-nums">
        {facts.map(([label, value]) => (
          <div key={label} className="min-w-0 space-y-0.5">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="font-medium wrap-break-word">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

const formatMinutes = (minutes?: number | null) => (minutes == null ? "—" : `${minutes} min`);

const formatHours = (from?: string | null, to?: string | null) =>
  from && to ? `${from.slice(0, 5)} – ${to.slice(0, 5)}` : "—";

/** The CRM stores a place as "latitude,longitude". */
function Place({ at }: { at?: string | null }) {
  if (!at) return "—";
  return (
    <a
      href={`https://www.google.com/maps?q=${encodeURIComponent(at)}`}
      target="_blank"
      rel="noreferrer"
      className="text-primary underline-offset-4 hover:underline"
    >
      View on map
    </a>
  );
}

export function AttendanceDetailsDialog({
  record,
  open,
  onOpenChange,
}: AttendanceDetailsDialogProps) {
  if (!record) return null;

  const { employee, shift_config: shift, policy_config: policy } = record;

  const result: Fact[] = [
    ["Clock-in", <AttendanceStatusBadge key="in" status={record.in_status} />],
    ["Clock-out", <AttendanceStatusBadge key="out" status={getOutStatus(record)} />],
    ["Total hours", record.total_hours ?? "—"],
  ];
  if (record.late_minutes) result.push(["Late by", formatMinutes(record.late_minutes)]);
  if (record.early_departure_minutes) {
    result.push(["Left early by", formatMinutes(record.early_departure_minutes)]);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90svh] flex-col gap-0 p-0 sm:max-w-4xl">
        <DialogHeader className="flex-row items-center gap-3 border-b p-5 pr-12">
          <EmployeeAvatar name={employee?.full_name} src={employee?.profile_image_url} size="lg" />
          <div className="min-w-0">
            <DialogTitle>{employee?.full_name || "Unknown employee"}</DialogTitle>
            <DialogDescription>
              {[employee?.employee_id, record.date].filter(Boolean).join(" · ")}
            </DialogDescription>
          </div>
        </DialogHeader>

        <div className="grid min-h-0 flex-1 content-start gap-5 overflow-y-auto p-5 md:grid-cols-2">
          <Facts
            title="Times"
            facts={[
              ["Session 1 in", formatTime(record.check_in)],
              ["Session 1 out", formatTime(record.session_1_out_time)],
              ["Session 2 in", formatTime(record.session_2_in_time)],
              ["Session 2 out", formatTime(record.check_out)],
              ["Clock-in place", <Place key="in" at={record.clock_in_location} />],
              ["Clock-out place", <Place key="out" at={record.clock_out_location} />],
            ]}
          />
          <Facts title="Result" facts={result} />
          <Facts
            title="Shift that day"
            facts={[
              ["Type", <span key="type" className="capitalize">{shift?.day_shift_type || "—"}</span>],
              [
                "Hours",
                shift?.is_working === false
                  ? "Day off"
                  : formatHours(shift?.start_time, shift?.end_time),
              ],
              ["Break", formatHours(shift?.break_start, shift?.break_end)],
            ]}
          />
          <Facts
            title="Policy that day"
            facts={[
              ["Name", policy?.name || "—"],
              ["Allowed late", formatMinutes(policy?.late_tolerance_minutes)],
              ["Allowed early leave", formatMinutes(policy?.early_departure_tolerance_minutes)],
            ]}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
