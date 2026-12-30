"use client";

import { AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Shown in place of a page that fails. The menu stays, so people can go on with another page. */
export default function PageError({ unstable_retry }: { unstable_retry: () => void }) {
  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-6 text-center">
      <div className="flex max-w-sm flex-col items-center gap-2">
        <AlertCircle aria-hidden className="size-8 text-destructive" />
        <h1 className="text-xl font-semibold">This page has a problem</h1>
        <p className="text-sm text-muted-foreground">
          Please try again. If it keeps happening, tell your administrator.
        </p>
      </div>
      <Button onClick={() => unstable_retry()}>Try again</Button>
    </div>
  );
}
