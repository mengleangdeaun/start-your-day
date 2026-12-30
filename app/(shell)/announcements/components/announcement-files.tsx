import React from "react";
import { X } from "lucide-react";

import { fileKind, formatFileSize } from "@/lib/files";
import { Button } from "@/components/ui/button";
import { FileLink } from "@/components/shared/file-preview";

import type { Announcement } from "../announcements";

export interface ShownFile {
  url: string;
  name: string;
  type?: string;
  size?: number;
}

/** Files picked in the CRM's library have the type "library", which says nothing about the file. */
export const toShownFiles = (announcement?: Announcement): ShownFile[] =>
  (announcement?.attachments_with_urls ?? []).map(({ url, name, type, size }) => ({
    url,
    name: name || "File",
    type: type?.includes("/") ? type : undefined,
    size,
  }));

/** The files, each opening over the page. With `onRemove` they can also be taken off. */
export function FileList({ files, onRemove }: { files: ShownFile[]; onRemove?: (index: number) => void }) {
  if (files.length === 0) return null;

  return (
    <ul className="grid grid-cols-1 gap-2">
      {files.map((file, index) => (
        <li key={file.url} className="flex items-center gap-3 rounded-lg bg-muted p-3">
          <FileLink files={files} index={index} className="min-w-0 flex-1 gap-3 text-foreground">
            {/* eslint-disable-next-line @next/next/no-img-element -- on the CRM's storage or this device */}
            <img
              src={fileKind(file) === "photo" ? file.url : "/vector/PDF.svg"}
              alt=""
              className={fileKind(file) === "photo" ? "size-10 shrink-0 rounded-sm object-cover" : "size-10 shrink-0 object-contain"}
            />
            <span className="min-w-0">
              <span className="block truncate font-medium" title={file.name}>
                {file.name}
              </span>
              {Boolean(file.size) && (
                <span className="block text-xs text-muted-foreground tabular-nums">{formatFileSize(file.size!)}</span>
              )}
            </span>
          </FileLink>
          {onRemove && (
            <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove ${file.name}`} onClick={() => onRemove(index)}>
              <X />
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}
