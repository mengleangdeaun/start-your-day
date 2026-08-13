"use client";

import { ThemeProvider } from "./theme-provider";
import { Toaster } from "./ui/sonner";
import { BreadcrumbProvider } from "@/lib/breadcrumb-context";
import { AuthProvider } from "@/hooks/use-auth";
import { User } from "@/app/actions/auth-actions";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// Helper to configure a global QueryClient
function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Set default staleTime to 1 minute to avoid aggressive refetching
        staleTime: 60 * 1000,
        refetchOnWindowFocus: false,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined = undefined;

function getQueryClient() {
  if (typeof window === "undefined") {
    // Server: always create a new query client
    return makeQueryClient();
  } else {
    // Browser: reuse existing query client across renders
    if (!browserQueryClient) browserQueryClient = makeQueryClient();
    return browserQueryClient;
  }
}

import { LanguageProvider } from "@/lib/i18n/context";

export default function Providers({ 
  children,
  initialUser = null,
}: { 
  children: React.ReactNode;
  initialUser?: User | null;
}) {
  const queryClient = getQueryClient();

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
        <LanguageProvider>
          <AuthProvider initialUser={initialUser}>
            <BreadcrumbProvider>
              {children}
            </BreadcrumbProvider>
          </AuthProvider>
          <Toaster position="top-center" richColors />
        </LanguageProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
