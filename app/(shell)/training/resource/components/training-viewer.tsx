import React from "react";
import { ExternalLink } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { buttonVariants } from "@/components/ui/button";
import { TrainingResource, resourceTypeLabels } from "../types";

interface TrainingViewerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  resource: TrainingResource | null;
}

const isWebAddress = (value?: string | null): value is string => /^https?:\/\//i.test(value ?? "");

/** The address to show in the frame: from the embed code when it has one, or else from the link. */
function getEmbedUrl(resource: TrainingResource) {
  const embedCode = resource.embed_code?.trim() || "";
  if (isWebAddress(embedCode)) return embedCode;

  // Only the address is taken from pasted HTML. Adding the HTML itself would run any script in it.
  const src = new DOMParser()
    .parseFromString(embedCode, "text/html")
    .querySelector("iframe")
    ?.getAttribute("src");
  if (isWebAddress(src)) return src;

  const url = (resource.link || "").trim();

  // Google Slides Conversion
  if (url.includes("docs.google.com/presentation")) {
    const matches = url.match(/\/d\/([a-zA-Z0-9-_]+)/);
    if (matches && matches[1]) {
      return `https://docs.google.com/presentation/d/${matches[1]}/embed?start=false&loop=false&delayms=3000`;
    }
  }

  // Google Docs Conversion
  if (url.includes("docs.google.com/document")) {
    const matches = url.match(/\/d\/([a-zA-Z0-9-_]+)/);
    if (matches && matches[1]) {
      return `https://docs.google.com/document/d/${matches[1]}/pub?embedded=true`;
    }
  }

  // YouTube Embed Conversion
  if (url.includes("youtube.com") || url.includes("youtu.be")) {
    let videoId = "";
    if (url.includes("youtu.be/")) {
      videoId = url.split("youtu.be/")[1]?.split(/[?#]/)[0];
    } else {
      videoId = url.split("v=")[1]?.split("&")[0];
    }
    if (videoId) {
      return `https://www.youtube.com/embed/${videoId}`;
    }
  }

  // Vimeo Embed Conversion
  if (url.includes("vimeo.com")) {
    const matches = url.match(/vimeo\.com\/([0-9]+)/);
    if (matches && matches[1]) {
      return `https://player.vimeo.com/video/${matches[1]}`;
    }
  }

  return isWebAddress(url) ? url : "";
}

export function TrainingViewer({ open, onOpenChange, resource }: TrainingViewerProps) {
  if (!resource) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-[90svh] flex-col gap-0 p-0 sm:max-w-6xl">
        <DialogHeader className="flex-row flex-wrap items-center justify-between gap-3 border-b p-5 pr-14">
          <div className="min-w-0 flex-1 basis-52">
            <DialogTitle className="truncate" title={resource.title}>
              {resource.title}
            </DialogTitle>
            <DialogDescription className="truncate" title={resource.description}>
              {resource.description || resourceTypeLabels[resource.resource_type]}
            </DialogDescription>
          </div>
          {isWebAddress(resource.link) && (
            <a
              href={resource.link}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <ExternalLink /> Open in new tab
            </a>
          )}
        </DialogHeader>
        {/* Inside the dialog, so the address is only worked out in the browser */}
        <Preview resource={resource} />
      </DialogContent>
    </Dialog>
  );
}

function Preview({ resource }: { resource: TrainingResource }) {
  const embedUrl = getEmbedUrl(resource);

  if (!embedUrl) {
    return (
      <p className="m-auto p-5 text-center text-muted-foreground">
        There is no preview for this material.
      </p>
    );
  }

  return (
    <iframe
      src={embedUrl}
      title={resource.title}
      className="min-h-0 w-full flex-1 rounded-b-2xl bg-muted"
      allowFullScreen
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
    />
  );
}
