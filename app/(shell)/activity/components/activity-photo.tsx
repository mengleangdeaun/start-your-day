"use client";

import React, { useState } from "react";
import { Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Fills its container. Shows an icon when the photo is missing or doesn't load. */
export function ActivityPhoto({
  src,
  alt,
  className,
}: {
  src?: string | null;
  alt: string;
  className?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string>();

  if (!src || failedSrc === src) {
    return (
      <span className="flex size-full items-center justify-center">
        <ImageIcon role="img" aria-label="No photo" className="size-4 text-subtle-foreground" />
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- the photos sit on the CRM's own storage
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className={cn("size-full", className)}
      onError={() => setFailedSrc(src)}
    />
  );
}
