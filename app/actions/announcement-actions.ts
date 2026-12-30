"use server";

import { getCrm, sendCrm, sendCrmForData, toQueryString } from "@/lib/crm-api";
import { cleanHtml } from "@/lib/clean-html";
import { fileProblem } from "@/lib/files";
import { fromQuillHtml } from "@/lib/quill-html";
import {
  type Announcement,
  type AnnouncementOptions,
  type AnnouncementPayload,
  type AnnouncementStats,
  FILE_ACCEPT,
  PHOTO_ACCEPT,
  filesProblem,
} from "@/app/(shell)/announcements/announcements";

type Result<T> = Promise<{ success: boolean; data?: T; error?: string }>;

export async function getAnnouncementsAction(filters: {
  search?: string;
  status?: string;
  page: number;
  per_page: number;
}): Result<{ data: Announcement[]; current_page: number; last_page: number; total: number }> {
  return getCrm(`/hr/announcements${toQueryString(filters)}`, "Failed to load announcements");
}

export async function getAnnouncementAction(id: number): Result<Announcement> {
  const res = await getCrm(`/hr/announcements/${Number(id)}`, "Failed to load the announcement");
  if (!res.success) return res;
  return { success: true, data: { ...res.data, safe_content: cleanHtml(fromQuillHtml(res.data.content ?? "")) } };
}

export async function getAnnouncementStatsAction(id: number): Result<AnnouncementStats> {
  return getCrm(`/hr/announcements/${Number(id)}/statistics`, "Failed to load who has opened it");
}

export async function getAnnouncementOptionsAction(): Result<AnnouncementOptions> {
  return getCrm("/hr/announcements-form-data", "Failed to load the branches and employees");
}

/** `files` holds the new "featured_image" and any number of new "attachments". */
export async function saveAnnouncementAction(
  payload: AnnouncementPayload,
  id?: number,
  files?: FormData
): Result<Announcement> {
  const endpoint = id ? `/hr/announcements/${Number(id)}` : "/hr/announcements";
  const fallback = "Failed to save the announcement";

  const isFile = (value: unknown): value is File => value instanceof File && value.size > 0;
  const photos = files?.getAll("featured_image").filter(isFile).slice(0, 1) ?? [];
  const attachments = files?.getAll("attachments").filter(isFile) ?? [];
  if (photos.length + attachments.length === 0) {
    return sendCrmForData(id ? "PUT" : "POST", endpoint, fallback, payload);
  }

  const problem =
    photos.map((file) => fileProblem(file, PHOTO_ACCEPT)).find(Boolean) ??
    attachments.map((file) => fileProblem(file, FILE_ACCEPT)).find(Boolean) ??
    filesProblem([...photos, ...attachments], attachments.length);
  if (problem) return { success: false, error: problem };

  const form = new FormData();
  for (const [name, value] of Object.entries(payload)) {
    form.append(
      name,
      Array.isArray(value) ? JSON.stringify(value) : typeof value === "boolean" ? String(Number(value)) : (value ?? "")
    );
  }
  photos.forEach((file) => form.append("featured_image", file));
  attachments.forEach((file) => form.append("attachments[]", file));
  // PHP reads files from a POST only
  if (id) form.append("_method", "PUT");
  return sendCrmForData("POST", endpoint, fallback, form);
}

/** Sends the alerts as well, unless the announcement has a later time. */
export async function publishAnnouncementAction(id: number) {
  return sendCrm("PUT", `/hr/announcements/${Number(id)}`, "Failed to publish the announcement", {
    status: "published",
    is_published: true,
  });
}

export async function showAnnouncementAction(id: number, isShown: boolean) {
  return sendCrm(
    "PUT",
    `/hr/announcements/${Number(id)}`,
    `Failed to ${isShown ? "show" : "hide"} the announcement`,
    { is_published: isShown }
  );
}

export async function deleteAnnouncementAction(id: number) {
  return sendCrm("DELETE", `/hr/announcements/${Number(id)}`, "Failed to delete the announcement");
}

/** "remind" alerts those who have not opened it, "resend-missing" those who never got it. */
export async function alertAgainAction(id: number, kind: "remind" | "resend-missing"): Result<{ sent: number }> {
  return sendCrmForData(
    "POST",
    `/hr/announcements/${Number(id)}/${kind === "remind" ? "remind" : "resend-missing"}`,
    kind === "remind" ? "Failed to send the reminder" : "Failed to send it"
  );
}
