"use client";

import React, { useState } from "react";
import { FileText, Download, ExternalLink, Loader2, AlertCircle, RefreshCw } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button, buttonVariants } from "@/components/ui/button";

export interface PdfPreviewProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pdfUrl: string;
  title?: string;
  downloadFileName?: string;
}

export function PdfPreview({
  open,
  onOpenChange,
  pdfUrl,
  title = "Document Preview",
  downloadFileName = "document.pdf",
}: PdfPreviewProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [key, setKey] = useState(0);

  const handleRefresh = () => {
    setIsLoading(true);
    setHasError(false);
    setKey((prev) => prev + 1);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl! w-full h-[90vh] flex flex-col p-0 overflow-hidden">
        {/* Header */}
        <DialogHeader className="px-5 py-3 border-b flex flex-row items-center justify-between shrink-0 max-md:flex-col max-md:items-start max-md:gap-3 max-md:pt-5">
          <div className="flex items-center gap-2 max-md:pr-8">
            <FileText className="h-4 w-4 shrink-0 text-primary" />
            <DialogTitle className="text-base">
              {title}
            </DialogTitle>
          </div>

          <div className="flex items-center gap-2 pr-6">
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
            >
              <RefreshCw />
              <span className="max-md:sr-only">Refresh</span>
            </Button>

            <a
              href={pdfUrl}
              target="_blank"
              rel="noreferrer"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <ExternalLink />
              <span className="max-md:sr-only">Open in New Tab</span>
            </a>

            <a
              href={pdfUrl}
              download={downloadFileName}
              className={buttonVariants({ variant: "default", size: "sm" })}
            >
              <Download />
              Download PDF
            </a>
          </div>
        </DialogHeader>

        {/* Content Viewer */}
        <div className="relative flex-1 bg-muted/10 w-full h-full overflow-hidden">
          {isLoading && !hasError && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-background/80 space-y-2">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <span className="text-xs text-muted-foreground">Loading document stream...</span>
            </div>
          )}

          {hasError ? (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center space-y-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive-soft text-destructive">
                <AlertCircle className="h-6 w-6" />
              </div>
              <h4 className="text-sm font-semibold text-foreground">Failed to render PDF preview</h4>
              <p className="text-xs text-muted-foreground max-w-md">
                The document stream could not be embedded directly in the browser viewer. You can download or open the document in a new browser tab.
              </p>
              <div className="flex gap-2 pt-2">
                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={buttonVariants({ variant: "outline", size: "sm" })}
                >
                  <ExternalLink /> Open File
                </a>
                <a
                  href={pdfUrl}
                  download={downloadFileName}
                  className={buttonVariants({ variant: "default", size: "sm" })}
                >
                  <Download /> Download File
                </a>
              </div>
            </div>
          ) : (
            <iframe
              key={key}
              src={`${pdfUrl}#toolbar=1&navpanes=0`}
              className="w-[calc(100%+14px)]! -mr-[14px]! h-full border-0"
              onLoad={() => setIsLoading(false)}
              onError={() => {
                setIsLoading(false);
                setHasError(true);
              }}
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default PdfPreview;
