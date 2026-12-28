import { Badge } from "@/components/ui/badge";

const statuses: Record<
  string,
  { label: string; variant: "success" | "info" | "warning" | "destructive" | "secondary" }
> = {
  "on time": { label: "On time", variant: "success" },
  early: { label: "Early", variant: "success" },
  present: { label: "Present", variant: "secondary" },
  "stay late": { label: "Stayed late", variant: "info" },
  overtime: { label: "Overtime", variant: "info" },
  warning: { label: "Warning", variant: "warning" },
  late: { label: "Late", variant: "destructive" },
  "early departure": { label: "Left early", variant: "destructive" },
  absent: { label: "Absent", variant: "destructive" },
};

export function AttendanceStatusBadge({ status }: { status?: string | null }) {
  if (!status) return <span className="text-muted-foreground">—</span>;

  // The CRM writes the same status in two ways: "Late", and "In-Late" right after the scan
  const config = statuses[status.toLowerCase().replace(/^(in|out)-/, "")];

  return <Badge variant={config?.variant ?? "secondary"}>{config?.label ?? status}</Badge>;
}
