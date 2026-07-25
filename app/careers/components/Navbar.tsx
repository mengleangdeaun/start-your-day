"use client";

import React from "react";
import Link from "next/link";
import { Briefcase } from "lucide-react";

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/careers" className="flex items-center gap-2.5 font-bold text-foreground">
          <span className="text-sm tracking-tight uppercase font-extrabold">
            SCC Group <span className="text-primary font-normal">Careers</span>
          </span>
        </Link>

        <nav className="flex items-center gap-4 text-xs font-medium">
          <Link
            href="/careers"
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            All Openings
          </Link>
        </nav>
      </div>
    </header>
  );
}
