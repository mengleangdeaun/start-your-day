export type NoticeType = "positive" | "negative" | "progress";

export interface StaffNoticePayload {
  employee_id: number;
  type: NoticeType;
  /** "2026-12-31" */
  notice_date: string;
  comment: string;
}

export interface StaffNotice extends Omit<StaffNoticePayload, "employee_id"> {
  id: number;
  employee: { full_name: string; employee_id: string; profile_image_url: string | null } | null;
  branch: string;
  creator: string;
}

export const noticeTypes: Record<NoticeType, { label: string; variant: "success" | "destructive" | "info" }> = {
  positive: { label: "Good work", variant: "success" },
  negative: { label: "Problem", variant: "destructive" },
  progress: { label: "Progress", variant: "info" },
};

export const noticeTypeOptions = Object.entries(noticeTypes).map(([value, { label }]) => ({ value, label }));
