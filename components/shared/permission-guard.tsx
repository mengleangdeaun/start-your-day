"use client";

import React from "react";
import { ShieldAlert, ArrowLeft, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface PermissionGuardProps {
  permission: string | string[];
  children: React.ReactNode;
}

export function PermissionGuard({ permission, children }: PermissionGuardProps) {
  const { user, hasPermission, isLoading } = useAuth();
  const router = useRouter();

  if (isLoading || !user) {
    return null;
  }

  if (!hasPermission(permission)) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-full max-w-md p-6 border border-border bg-card space-y-5 rounded-none shadow-none">
          <div className="mx-auto w-10 h-10 border border-destructive/30 bg-destructive/10 text-destructive flex items-center justify-center rounded-none">
            <ShieldAlert className="w-5 h-5" />
          </div>

          <div className="space-y-1.5">
            <h2 className="text-lg font-bold text-foreground tracking-tight">Access Denied</h2>
            <p className="text-xs text-muted-foreground leading-normal">
              You do not have permission to access this page. If you believe this is an error, please contact your system administrator.
            </p>
          </div>

          <div className="flex items-center justify-center gap-2 pt-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.back()}
              className="gap-2 text-xs rounded-none"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Go Back
            </Button>
            <Link href="/dashboard">
              <Button size="sm" className="gap-2 text-xs rounded-none">
                <Home className="w-3.5 h-3.5" />
                Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
