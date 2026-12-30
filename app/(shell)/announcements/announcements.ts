import type { User } from "@/app/actions/auth-actions";
import { formatFileSize } from "@/lib/files";
import { cambodiaDay, crmDay } from "@/lib/today";

export type AnnouncementType = "info" | "success" | "warning" | "danger";
export type Audience = "all" | "branch" | "department" | "employee";
export type HomePlace = "none" | "top_banner" | "home_popup" | "home_image_section";

export interface Attachment {
  name?: string;
  path: string;
  size?: number;
  type?: string;
  url: string;
}

export interface Announcement {
  id: number;
  title: string | null;
  type: AnnouncementType;
  short_description: string | null;
  content: string | null;
  /** The text without code, safe to put on the page. Only when one announcement is loaded. */
  safe_content?: string;
  start_date: string | null;
  end_date: string | null;
  featured_image_url: string | null;
  attachments_with_urls: Attachment[];
  targeting_type: Audience;
  target_ids: (number | string)[] | null;
  published_at: string | null;
  is_published: boolean;
  status: "draft" | "published" | "expired";
  notifications_sent_at: string | null;
  send_notification: boolean;
  send_telegram: boolean;
  /** Another title for the app's home screen, only written in the CRM */
  pwa_title: string | null;
  pwa_display_type: HomePlace | "standard" | null;
  views_count: number;
  created_by?: { name: string } | null;
}

export interface AnnouncementStats {
  total_targeted: number;
  total_missing: number;
  can_resend: boolean;
  /** Employees who allowed alerts on at least one phone */
  total_push_enabled: number;
  /** Of those, the ones who have not opened it */
  total_remindable: number;
  last_reminded_at: string | null;
  /** Set while it is too early for another reminder */
  remind_available_at: string | null;
  can_remind: boolean;
  total_viewed: number;
  viewers: {
    id: number;
    viewed_at: string;
    employee: { full_name: string; employee_id: string | null; department: { name: string } | null } | null;
  }[];
}

export interface AnnouncementOptions {
  branches: { id: number; name: string }[];
  departments: { id: number; name: string }[];
  /** Also those who left. Someone who only works with some branches gets only the employees there. */
  employees: { id: number; full_name: string; employee_id: string | null; branch_id: number | null }[];
}

type BadgeVariant = "secondary" | "info" | "success" | "warning" | "destructive";

export const announcementTypes: Record<AnnouncementType, { label: string; variant: BadgeVariant }> = {
  info: { label: "Info", variant: "info" },
  success: { label: "Good news", variant: "success" },
  warning: { label: "Warning", variant: "warning" },
  danger: { label: "Urgent", variant: "destructive" },
};

export const audiences: Record<Audience, { label: string; one: string; many: string }> = {
  all: { label: "Everyone", one: "", many: "" },
  branch: { label: "Branches", one: "branch", many: "branches" },
  department: { label: "Departments", one: "department", many: "departments" },
  employee: { label: "Employees", one: "employee", many: "employees" },
};

export const homePlaces: Record<HomePlace, string> = {
  none: "Not on the home screen",
  top_banner: "Banner at the top",
  home_popup: "Pop-up",
  home_image_section: "Photo slide",
};

export const statusOptions = [
  { value: "draft", label: "Draft" },
  { value: "published", label: "Published" },
  // The CRM's word
  { value: "expired", label: "Ended" },
];

/** What the CRM takes, and what fits in one request. */
export const PHOTO_ACCEPT = "image/jpeg,image/png,image/webp";
export const FILE_ACCEPT = `application/pdf,${PHOTO_ACCEPT}`;
export const MAX_ATTACHMENTS = 5;
export const MAX_TOTAL_SIZE = 10 * 1024 * 1024;

export function filesProblem(newFiles: { size: number }[], attachmentCount: number) {
  if (attachmentCount > MAX_ATTACHMENTS) return `You can add up to ${MAX_ATTACHMENTS} files.`;
  if (newFiles.reduce((sum, file) => sum + file.size, 0) > MAX_TOTAL_SIZE) {
    return `The new files can't be larger than ${formatFileSize(MAX_TOTAL_SIZE)} together.`;
  }
}

export const announcementTitle = (announcement: Pick<Announcement, "title" | "pwa_title">) =>
  announcement.title || announcement.pwa_title || "No title";

export const countOf = (count: number, one: string, many = `${one}s`) =>
  `${count.toLocaleString("en-US")} ${count === 1 ? one : many}`;

export function describeAudience({ targeting_type, target_ids }: Pick<Announcement, "targeting_type" | "target_ids">) {
  const { label, one, many } = audiences[targeting_type] ?? audiences.all;
  return one ? countOf(target_ids?.length ?? 0, one, many) : label;
}

/** Always Cambodia's clock, the one the CRM sends by. */
export const formatMoment = (value: string | Date) =>
  new Date(value).toLocaleString("en-US", {
    timeZone: "Asia/Phnom_Penh",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

const cambodiaTime = (date: Date) =>
  date.toLocaleTimeString("en-GB", { timeZone: "Asia/Phnom_Penh", hour: "2-digit", minute: "2-digit" });

/** When employees get to see it: the CRM waits for both dates. */
export function publishTime({ published_at, start_date }: Pick<Announcement, "published_at" | "start_date">) {
  const times = [published_at, start_date].flatMap((value) => (value ? [new Date(value).getTime()] : []));
  return times.length ? new Date(Math.max(...times)) : null;
}

export type StatusKey = "draft" | "scheduled" | "live" | "hidden" | "ended";

export const statusBadges: Record<StatusKey, { label: string; variant: BadgeVariant }> = {
  draft: { label: "Draft", variant: "secondary" },
  scheduled: { label: "Scheduled", variant: "info" },
  live: { label: "Live", variant: "success" },
  hidden: { label: "Hidden", variant: "warning" },
  ended: { label: "Ended", variant: "secondary" },
};

export function statusOf(announcement: Announcement, now = new Date()): StatusKey {
  const { status, end_date, is_published } = announcement;
  if (status === "draft") return "draft";
  if (status === "expired" || (end_date && crmDay(end_date) < cambodiaDay(now))) return "ended";
  if (!is_published) return "hidden";
  return (publishTime(announcement) ?? now) > now ? "scheduled" : "live";
}

/** The CRM lets these people reach only their own branches. */
export const isBranchLimited = (user: User | null) =>
  Boolean(user) &&
  !["global", "all", "company"].includes(user!.data_scope_level?.toLowerCase() ?? "") &&
  !user!.roles.some((role) => ["super-admin", "super_admin"].includes(role.slug));

export interface AnnouncementValues {
  title: string;
  short_description: string;
  content: string;
  type: AnnouncementType;
  audience: Audience;
  targets: string[];
  when: "now" | "later";
  day: string;
  time: string;
  lastDay: string;
  alert: boolean;
  telegram: boolean;
  place: HomePlace;
}

export function initialValues(record: Announcement | undefined, isLimited: boolean, now = new Date()): AnnouncementValues {
  const time = record && publishTime(record);
  const isLater = Boolean(time && time > now);
  const place = record?.pwa_display_type;
  return {
    title: record?.title ?? "",
    short_description: record?.short_description ?? "",
    content: record?.content ?? "",
    type: record?.type ?? "info",
    audience: record?.targeting_type ?? (isLimited ? "branch" : "all"),
    targets: (record?.target_ids ?? []).map(String),
    when: isLater ? "later" : "now",
    day: isLater ? cambodiaDay(time!) : "",
    time: isLater ? cambodiaTime(time!) : "08:00",
    lastDay: crmDay(record?.end_date),
    alert: record?.send_notification ?? true,
    telegram: record?.send_telegram ?? false,
    place: place && place in homePlaces ? (place as HomePlace) : "none",
  };
}

/** The time can still be chosen until employees can see it. */
export function canChooseTime(record: Announcement | undefined, now = new Date()) {
  return !record || record.status === "draft" || Boolean((publishTime(record) ?? now) > now);
}

/** It goes out together with the phone alert. For chosen employees it would land in the main group. */
export const canUseTelegram = ({ alert, audience }: Pick<AnnouncementValues, "alert" | "audience">) =>
  alert && audience !== "employee";

/** Why this can't be saved. A draft may still be incomplete. */
export function valuesProblem(
  values: AnnouncementValues,
  { record, hasPhoto, asDraft, now = new Date() }: { record?: Announcement; hasPhoto: boolean; asDraft: boolean; now?: Date }
) {
  if (!values.title.trim() && !record?.pwa_title) return "Write a title.";
  if (asDraft) return;

  if (values.audience !== "all" && values.targets.length === 0) return "Choose who gets it.";
  if (values.place === "home_image_section" && !hasPhoto) return "A photo slide needs a main photo.";

  const today = cambodiaDay(now);
  let firstDay = today;
  if (canChooseTime(record, now) && values.when === "later") {
    if (!values.day) return "Choose the day to publish.";
    if (`${values.day} ${values.time}` <= `${today} ${cambodiaTime(now)}`) return "Choose a time that is still to come.";
    // The CRM looks for alerts to send every 5 minutes, and rests at night
    if (values.alert && (values.time < "06:00" || values.time > "21:55")) {
      return "Phone alerts can only go out between 6:00 AM and 9:55 PM.";
    }
    firstDay = values.day;
  }
  // An announcement that has ended can still be corrected
  if (values.lastDay && values.lastDay < firstDay && values.lastDay !== crmDay(record?.end_date)) {
    return firstDay === today ? "The last day can't be in the past." : "The last day can't be before the day it is published.";
  }
}

export type AnnouncementPayload = Record<string, string | number[] | string[] | boolean | null>;

export function toPayload(
  values: AnnouncementValues,
  { record, asDraft, now = new Date() }: { record?: Announcement; asDraft: boolean; now?: Date }
): AnnouncementPayload {
  const payload: AnnouncementPayload = {
    title: values.title.trim(),
    short_description: values.short_description.trim(),
    content: values.content,
    type: values.type,
    targeting_type: values.audience,
    target_ids: values.audience === "all" ? null : values.targets.map(Number),
    // Without a time the CRM ends it in the morning of that day
    end_date: values.lastDay && `${values.lastDay} 23:59:59`,
  };

  // "standard" is the CRM's other word for not on the home screen
  if (!record || initialValues(record, false).place !== values.place) payload.pwa_display_type = values.place;

  if (!record?.notifications_sent_at) {
    payload.send_notification = values.alert;
    payload.send_telegram = values.telegram && canUseTelegram(values);
  }

  if (canChooseTime(record, now)) {
    payload.start_date = null;
    if (values.when === "later") {
      payload.published_at = values.day && `${values.day} ${values.time}:00`;
    } else {
      // The CRM fills in the time when a draft is published
      payload.published_at = asDraft ? null : `${cambodiaDay(now)} ${cambodiaTime(now)}:00`;
    }
  }

  if (asDraft) payload.status = "draft";
  else if (record?.status === "expired" && values.lastDay >= cambodiaDay(now)) payload.status = "published";
  else if (record?.status === "expired" && !values.lastDay) payload.status = "published";

  return payload;
}

/** Whether saving a published announcement sends the phone alert right away. The CRM sends it once. */
export function alertsOnSave(values: AnnouncementValues, record: Announcement, now = new Date()) {
  const status = toPayload(values, { record, asDraft: false, now }).status ?? record.status;
  return (
    values.alert &&
    !record.notifications_sent_at &&
    record.is_published &&
    status === "published" &&
    !(canChooseTime(record, now) && values.when === "later")
  );
}
