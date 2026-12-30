export type ActivityStatus = "submitted" | "reviewed" | "flagged";

export interface EmployeeBasic {
  id: number;
  full_name: string;
  employee_id: string;
  profile_image_url?: string | null;
  designation?: { name: string };
  branch?: { id?: number; name: string };
}

export interface HrActivity {
  id: number;
  employee: EmployeeBasic;
  photo_url?: string | null;
  attachment_urls?: string[];
  activity_type?: string;
  submitted_at: string;
  activity_date?: string;
  latitude?: string | number;
  longitude?: string | number;
  location_name?: string;
  status: ActivityStatus;
  comment?: string;
  admin_note?: string;
}

export interface PaginatedHrActivityResponse {
  data: HrActivity[];
  links?: {
    first?: string;
    last?: string;
    prev?: string;
    next?: string;
  };
  meta?: {
    current_page: number;
    from?: number;
    last_page: number;
    per_page: number;
    to?: number;
    total: number;
  };
}

export const activityStatusConfig: Record<
  ActivityStatus,
  { label: string; variant: "info" | "success" | "destructive" }
> = {
  submitted: { label: "Submitted", variant: "info" },
  reviewed: { label: "Reviewed", variant: "success" },
  flagged: { label: "Flagged", variant: "destructive" },
};

export const activityStatusOptions = Object.entries(activityStatusConfig).map(
  ([value, { label }]) => ({ value: value as ActivityStatus, label })
);

/** The main photo is also the first attachment, so it is counted once. */
export const getPhotos = (activity: HrActivity) => [
  ...new Set([activity.photo_url, ...(activity.attachment_urls ?? [])].filter((url): url is string => Boolean(url))),
];

export const formatSubmittedAt = (value: string) =>
  new Date(value).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
