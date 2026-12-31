import { Badge } from "@/components/ui/badge";

import { statusKey, statuses } from "../attendance-status";

export function AttendanceStatusBadge({ status }: { status?: string | null }) {
  if (!status) return <span className="text-muted-foreground">—</span>;

  const config = statuses[statusKey(status)];

  return <Badge variant={config?.variant ?? "secondary"}>{config?.label ?? status}</Badge>;
}
