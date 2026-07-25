"use client";

import React from "react";

export function Footer() {
  return (
    <footer className="w-full border-t border-border bg-card py-8 text-center text-xs text-muted-foreground">
      <div className="mx-auto max-w-6xl px-4 space-y-2">
        <p className="font-medium text-foreground">Start Your Day — Talent Recruitment Portal</p>
        <p className="text-[11px]">
          © {new Date().getFullYear()} Start Your Day. All rights reserved. Equal opportunity employer.
        </p>
      </div>
    </footer>
  );
}
