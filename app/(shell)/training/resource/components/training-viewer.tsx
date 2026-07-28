import React from "react";
import {
  CircleHelp,
  ExternalLink,
  FileText,
  Presentation,
  School,
  TvMinimalPlay,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { TrainingResource } from "../types";

interface TrainingViewerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  resource: TrainingResource | null;
}

export function TrainingViewer({ open, onOpenChange, resource }: TrainingViewerProps) {
  if (!resource) return null;

  // Helper to get resource type icon
  const getResourceIcon = (type: string) => {
    switch (type) {
      case "google_slide":
        return <Presentation className="text-amber-500 h-5 w-5" />;
      case "canva":
        return <School className="text-purple-500 h-5 w-5" />;
      case "google_doc":
        return <FileText className="text-blue-500 h-5 w-5" />;
      case "pdf":
        return <FileText className="text-rose-500 h-5 w-5" />;
      case "video":
        return <TvMinimalPlay className="text-red-500 h-5 w-5" />;
      default:
        return <CircleHelp className="text-muted-foreground h-5 w-5" />;
    }
  };

  // Helper to extract or construct embed URL from various platform links
  const getEmbedUrl = () => {
    const embedCode = resource.embed_code?.trim() || "";

    // 1. Raw <iframe> tags are handled directly via dangerouslySetInnerHTML
    if (embedCode.startsWith("<iframe")) {
      return "";
    }

    // 2. Plain URL in embed_code
    if (embedCode.startsWith("http")) {
      return embedCode;
    }

    const url = (resource.link || "").trim();
    if (!url) return "";

    // 3. Google Slides Conversion
    if (url.includes("docs.google.com/presentation")) {
      const matches = url.match(/\/d\/([a-zA-Z0-9-_]+)/);
      if (matches && matches[1]) {
        return `https://docs.google.com/presentation/d/${matches[1]}/embed?start=false&loop=false&delayms=3000`;
      }
    }

    // 4. Google Docs Conversion
    if (url.includes("docs.google.com/document")) {
      const matches = url.match(/\/d\/([a-zA-Z0-9-_]+)/);
      if (matches && matches[1]) {
        return `https://docs.google.com/document/d/${matches[1]}/pub?embedded=true`;
      }
    }

    // 5. YouTube Embed Conversion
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

    // 6. Vimeo Embed Conversion
    if (url.includes("vimeo.com")) {
      const matches = url.match(/vimeo\.com\/([0-9]+)/);
      if (matches && matches[1]) {
        return `https://player.vimeo.com/video/${matches[1]}`;
      }
    }

    // Default: Fallback directly to direct URL link
    return url;
  };

  const embedUrl = getEmbedUrl();
  const isRawIframe = Boolean(
    resource.embed_code && resource.embed_code.trim().startsWith("<iframe")
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-6xl w-[95vw] h-[90vh] flex flex-col p-0 overflow-hidden">
        
        {/* Header */}
        <DialogHeader className="px-6 py-4 border-b border-border/50 shrink-0 flex flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 bg-muted/60 flex items-center justify-center border border-border/60 shrink-0">
              {getResourceIcon(resource.resource_type)}
            </div>
            <div className="min-w-0">
              <DialogTitle className="text-base font-bold truncate tracking-tight text-foreground">
                {resource.title}
              </DialogTitle>
              {resource.description ? (
                <DialogDescription className="text-xs text-muted-foreground truncate">
                  {resource.description}
                </DialogDescription>
              ) : (
                <DialogDescription className="text-[10px] text-muted-foreground uppercase font-semibold tracking-wider">
                  Training Resource Preview
                </DialogDescription>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 mr-10">
            {resource.link && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => window.open(resource.link, "_blank")}
                className="h-8 text-xs gap-1.5 font-semibold cursor-pointer"
              >
                <ExternalLink className="h-3.5 w-3.5" /> Open Link
              </Button>
            )}
          </div>
        </DialogHeader>

        {/* Content Viewer Body */}
        <div className="flex-1 bg-muted/10 p-4 sm:p-5 relative overflow-hidden flex flex-col">
          <div className="flex-1 border border-border bg-background overflow-hidden relative shadow-xs">
            {isRawIframe ? (
              <div 
                className="w-full h-full [&>iframe]:w-full [&>iframe]:h-full [&>iframe]:border-0"
                dangerouslySetInnerHTML={{ __html: resource.embed_code || "" }} 
              />
            ) : embedUrl ? (
              <iframe 
                src={embedUrl}
                title={resource.title}
                className="w-full h-full border-0"
                allowFullScreen
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center gap-3">
                <p className="text-sm font-semibold text-muted-foreground">
                  No inline preview could be generated for this material.
                </p>
                {resource.link && (
                  <Button 
                    variant="default" 
                    size="sm"
                    onClick={() => window.open(resource.link, "_blank")} 
                    className="font-bold gap-1.5 cursor-pointer"
                  >
                    <ExternalLink className="h-3.5 w-3.5" /> Open in New Tab
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>

      </DialogContent>
    </Dialog>
  );
}