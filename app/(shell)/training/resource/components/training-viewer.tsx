import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { TrainingResource } from "../types";

interface TrainingViewerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  resource: TrainingResource | null;
}

export function TrainingViewer({ open, onOpenChange, resource }: TrainingViewerProps) {
  if (!resource) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* 
        Set a wide width and fixed tall height so the presentation/document 
        viewer feels like an expansive modal. 
      */}
      <DialogContent className="sm:max-w-5xl w-[95vw] h-[85vh] flex flex-col p-0 overflow-hidden">
        <DialogHeader className="p-4 md:p-6 pb-4 border-b border-border/50 shrink-0">
          <DialogTitle className="text-xl font-bold">{resource.title}</DialogTitle>
          {resource.description && (
            <DialogDescription className="text-sm line-clamp-2 mt-1">
              {resource.description}
            </DialogDescription>
          )}
        </DialogHeader>
        
        <div className="flex-1 bg-muted/10 relative overflow-hidden">
          {resource.embed_code ? (
            <div 
              className="absolute inset-0 w-full h-full [&>iframe]:w-full [&>iframe]:h-full [&>iframe]:border-0"
              dangerouslySetInnerHTML={{ __html: resource.embed_code }}
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-6 text-center gap-3">
              <span className="text-sm">No embed code provided for this material.</span>
              <a 
                href={resource.link} 
                target="_blank" 
                rel="noreferrer" 
                className="text-primary hover:underline font-medium text-sm"
              >
                Open material in a new tab &rarr;
              </a>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}