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
        <div className="w-full max-w-md space-y-5 rounded-xl bg-card p-6">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-destructive-soft text-destructive">
            <ShieldAlert className="w-5 h-5" />
          </div>

          <div className="space-y-1.5">
            <h2 className="text-lg font-semibold">Access denied</h2>
            <p className="text-sm text-muted-foreground">
              You do not have permission to access this page. If you believe this is an error, please contact your system administrator.
            </p>
          </div>

          <div className="flex items-center justify-center gap-2 pt-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.back()}
             
            >
              <ArrowLeft />
              Go back
            </Button>
            <Link href="/dashboard">
              <Button size="sm">
                <Home />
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
