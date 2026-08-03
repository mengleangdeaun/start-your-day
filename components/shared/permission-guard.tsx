"use client";

import React from "react";
import { ShieldAlert, ArrowLeft, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface PermissionGuardProps {
  permission: string;
  children: React.ReactNode;
}

export function PermissionGuard({ permission, children }: PermissionGuardProps) {
  const { hasPermission, isLoading } = useAuth();
  const router = useRouter();

  if (isLoading) {
    return null;
  }

  if (!hasPermission(permission)) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-full max-w-md p-8 rounded-lg border border-border bg-card space-y-6">
          <div className="mx-auto w-12 h-12 rounded-full bg-destructive/10 text-destructive flex items-center justify-center">
            <ShieldAlert className="w-6 h-6" />
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-bold text-foreground">Access Denied</h2>
            <p className="text-sm text-muted-foreground">
              You do not have permission to access this page. If you believe this is an error, please contact your system administrator.
            </p>
          </div>

          <div className="flex items-center justify-center gap-3 pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.back()}
              className="gap-2 text-xs"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Go Back
            </Button>
            <Button size="sm" asChild className="gap-2 text-xs">
              <Link href="/dashboard">
                <Home className="w-3.5 h-3.5" />
                Dashboard
              </Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
