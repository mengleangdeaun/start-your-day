type Variant = "success" | "info" | "warning" | "destructive" | "secondary";

/** In the order of the day: coming in, going home, not here */
export const statuses: Record<string, { label: string; variant: Variant }> = {
  "on time": { label: "On time", variant: "success" },
  early: { label: "Early", variant: "success" },
  present: { label: "Present", variant: "secondary" },
  warning: { label: "Warning", variant: "warning" },
  late: { label: "Late", variant: "destructive" },
  "stay late": { label: "Stayed late", variant: "info" },
  overtime: { label: "Overtime", variant: "info" },
  "early departure": { label: "Left early", variant: "destructive" },
  absent: { label: "Absent", variant: "destructive" },
  "day off": { label: "Day off", variant: "secondary" },
};

/** The CRM writes the same status in two ways: "Late", and "In-Late" right after the scan */
export const statusKey = (status: string) => status.toLowerCase().replace(/^(in|out)-/, "");
