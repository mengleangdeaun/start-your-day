import { activityStatusConfig, type ActivityStatus } from "@/app/(shell)/activity/types";
import { AttendanceStatusBadge } from "@/app/(shell)/attendance/components/attendance-status-badge";
import { Badge } from "@/components/ui/badge";
import type { ReportEvent } from "../report";

export function EventStatus({ event }: { event: ReportEvent }) {
  if (!event.isActivity) return <AttendanceStatusBadge status={event.status} />;
  const config = activityStatusConfig[event.status as ActivityStatus];
  return config ? <Badge variant={config.variant}>{config.label}</Badge> : null;
}
