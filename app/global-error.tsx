"use client";

import "./globals.css";
import { Button } from "@/components/ui/button";

/** Shown when the root layout fails, which mostly means the CRM can't be reached. The session is kept. */
export default function GlobalError({ unstable_retry }: { unstable_retry: () => void }) {
  return (
    <html lang="en">
      <body>
        <title>Can&apos;t load the portal</title>
        <main className="flex min-h-dvh flex-col items-center justify-center gap-6 p-6 text-center">
          <div className="flex max-w-sm flex-col gap-2">
            <h1 className="text-2xl font-semibold">We can&apos;t load the portal right now</h1>
            <p className="text-sm text-muted-foreground">
              The server didn&apos;t answer. You are still signed in, so please try again in a moment.
            </p>
          </div>
          <Button className="h-10 px-4 text-sm" onClick={() => unstable_retry()}>Try again</Button>
        </main>
      </body>
    </html>
  );
}
