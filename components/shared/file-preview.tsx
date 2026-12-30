"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Download, ExternalLink, FileText, FileX, Loader2 } from "lucide-react";

import { fileKind } from "@/lib/files";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export interface PreviewFile {
  url: string;
  /** Shown as the title */
  name: string;
  /** Needed when the address doesn't end in .jpg, .pdf and so on */
  type?: string;
  /** Adds a Download button. Browsers only allow it for files of this site. */
  downloadName?: string;
}

interface FilePreviewProps {
  files: PreviewFile[];
  /** The file that is shown, or null when closed */
  index: number | null;
  onChange: (index: number | null) => void;
}

/** Shows a file over the page, with buttons and arrow keys to the others. Put it inside the dialog it opens from. */
export function FilePreview({ files, index, onChange }: FilePreviewProps) {
  // Keeps the file in view while the window closes
  const [shown, setShown] = useState(0);
  if (index !== null && index !== shown) setShown(index);
  const file = files[shown];

  const step = (by: number) => {
    if (index !== null && files[index + by]) onChange(index + by);
  };

  if (!file) return null;

  return (
    <Dialog open={index !== null} onOpenChange={(open) => !open && onChange(null)}>
      <DialogContent
        className="flex h-[90svh] flex-col gap-0 p-0 sm:max-w-6xl"
        onKeyDown={(e) => {
          if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
          // In a large photo the arrow keys move the photo
          if ((e.target as HTMLElement).closest("[data-zoomed]")) return;
          e.preventDefault();
          step(e.key === "ArrowRight" ? 1 : -1);
        }}
      >
        <DialogHeader className="border-b p-5 pr-12">
          <DialogTitle className="truncate" title={file.name}>{file.name}</DialogTitle>
          {files.length > 1 && (
            <DialogDescription aria-live="polite" className="tabular-nums">
              {`${shown + 1} of ${files.length}`}
            </DialogDescription>
          )}
        </DialogHeader>

        <div className="relative flex min-h-0 flex-1 bg-muted">
          <FileView key={file.url} file={file} />
        </div>

        <div className="flex items-center gap-2 border-t px-5 py-4">
          {files.length > 1 &&
            ([["Previous file", -1, ChevronLeft], ["Next file", 1, ChevronRight]] as const).map(([label, by, Icon]) => (
              <Button
                key={label}
                variant="outline"
                size="icon"
                aria-label={label}
                disabled={!files[shown + by]}
                // Or the arrow keys would stop at the last file
                focusableWhenDisabled
                className="aria-disabled:pointer-events-none aria-disabled:opacity-50"
                onClick={() => step(by)}
              >
                <Icon />
              </Button>
            ))}
          <div className="ml-auto flex gap-2">
            {file.downloadName && (
              <a href={file.url} download={file.downloadName} className={buttonVariants({ variant: "outline" })}>
                <Download />
                Download
              </a>
            )}
            <a href={file.url} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "outline" })}>
              <ExternalLink />
              Open in new tab
            </a>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function FileView({ file }: { file: PreviewFile }) {
  const [state, setState] = useState<"loading" | "ready" | "broken">("loading");
  const [isZoomed, setIsZoomed] = useState(false);
  const kind = fileKind(file);

  if (state === "broken") return <Message icon={FileX} text="This file is missing or damaged." />;

  // Phones show only the first page of a PDF inside a page, or nothing
  if (kind === "other" || (kind === "pdf" && (!navigator.pdfViewerEnabled || matchMedia("(pointer: coarse)").matches))) {
    return (
      <Message icon={FileText} text="This file can't be shown here.">
        <a href={file.url} target="_blank" rel="noreferrer" className={buttonVariants()}>
          Open file
        </a>
      </Message>
    );
  }

  return (
    <>
      {state === "loading" && (
        <p role="status" className="absolute inset-0 flex items-center justify-center gap-2 text-muted-foreground">
          <Loader2 aria-hidden className="size-5 animate-spin" />
          Loading…
        </p>
      )}
      {kind === "pdf" ? (
        <iframe src={`${file.url}#navpanes=0`} title={file.name} onLoad={() => setState("ready")} className="relative size-full border-0" />
      ) : (
        <div
          data-zoomed={isZoomed || undefined}
          // Moving a large photo must not drag the window on a phone
          data-base-ui-swipe-ignore={isZoomed ? "" : undefined}
          className="relative flex size-full overflow-auto overscroll-contain"
        >
          <button
            type="button"
            aria-label={isZoomed ? "Make the photo fit" : "Show the photo in full size"}
            onClick={() => setIsZoomed(!isZoomed)}
            className={cn(
              // Centred with a margin: a photo larger than the window can then be scrolled to its start
              "m-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
              isZoomed ? "cursor-zoom-out" : "flex size-full cursor-zoom-in items-center justify-center p-2"
            )}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- the files sit on the CRM's own storage */}
            <img
              src={file.url}
              alt={file.name}
              onLoad={() => setState("ready")}
              onError={() => setState("broken")}
              className={isZoomed ? "max-w-none" : "max-h-full max-w-full object-contain"}
            />
          </button>
        </div>
      )}
    </>
  );
}

function Message({ icon: Icon, text, children }: { icon: typeof FileX; text: string; children?: React.ReactNode }) {
  return (
    <div role="status" className="m-auto flex flex-col items-center gap-3 p-5 text-center text-muted-foreground">
      <Icon aria-hidden className="size-8" />
      <p>{text}</p>
      {children}
    </div>
  );
}

/** A link that shows `files[index]` over the page. It stays a real link, for a new tab with Ctrl or the right button. */
export function FileLink({
  files,
  index = 0,
  className,
  children,
}: {
  files: PreviewFile[];
  index?: number;
  className?: string;
  children: React.ReactNode;
}) {
  const [shown, setShown] = useState<number | null>(null);

  return (
    <>
      <a
        href={files[index].url}
        target="_blank"
        rel="noreferrer"
        onClick={(e) => {
          if (e.ctrlKey || e.metaKey || e.shiftKey) return;
          e.preventDefault();
          setShown(index);
        }}
        className={cn(
          "flex w-fit items-center gap-1.5 text-primary underline-offset-4 hover:underline pointer-coarse:min-h-11",
          className
        )}
      >
        {children}
      </a>
      <FilePreview files={files} index={shown} onChange={setShown} />
    </>
  );
}
