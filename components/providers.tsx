"use client";

import { ThemeProvider } from "./theme-provider";
import { Toaster } from "./ui/sonner";
import { BreadcrumbProvider } from "@/lib/breadcrumb-context";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <BreadcrumbProvider>
        {children}
      </BreadcrumbProvider>
      <Toaster richColors />
    </ThemeProvider>
  );
}
