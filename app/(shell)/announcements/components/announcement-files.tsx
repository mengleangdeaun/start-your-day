import type { ShownFile } from "@/components/shared/file-list";

import type { Announcement } from "../announcements";

/** Files picked in the CRM's library have the type "library", which says nothing about the file. */
export const toShownFiles = (announcement?: Announcement): ShownFile[] =>
  (announcement?.attachments_with_urls ?? []).map(({ url, name, type, size }) => ({
    url,
    name: name || "File",
    type: type?.includes("/") ? type : undefined,
    size,
  }));
