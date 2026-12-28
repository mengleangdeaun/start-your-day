"use client";

import * as React from "react";
import Link from "next/link";
import { SidebarTrigger } from "@/components/ui/sidebar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { useBreadcrumbsValue } from "@/lib/breadcrumb-context";
import { useAuth } from "@/hooks/use-auth";
import { ModeToggle } from "@/components/mode-toggle";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { LogOut, ChevronDown } from "lucide-react";

export default function Header() {
  const breadcrumbs = useBreadcrumbsValue();
  const { user, logout } = useAuth();

  const getInitials = (name: string) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-2 border-b px-2 sm:px-4">
      <div className="flex min-w-0 items-center gap-2">
        {/* Sidebar trigger */}
        <SidebarTrigger className="text-muted-foreground" />

        {/* Breadcrumbs — only shown when a page provides them */}
        {breadcrumbs.length > 0 && (
          <Breadcrumb>
            <BreadcrumbList>
              {breadcrumbs.map((segment, index) => {
                const isLast = index === breadcrumbs.length - 1;
                return (
                  <React.Fragment key={segment.label}>
                    <BreadcrumbItem className={isLast ? undefined : "max-sm:hidden"}>
                      {isLast || !segment.href ? (
                        <BreadcrumbPage>{segment.label}</BreadcrumbPage>
                      ) : (
                        <BreadcrumbLink render={<Link href={segment.href as any} />}>
                          {segment.label}
                        </BreadcrumbLink>
                      )}
                    </BreadcrumbItem>
                    {!isLast && <BreadcrumbSeparator className="max-sm:hidden" />}
                  </React.Fragment>
                );
              })}
            </BreadcrumbList>
          </Breadcrumb>
        )}
      </div>

      {/* User Session Settings & Profile */}
      <div className="flex shrink-0 items-center gap-1">
        <ModeToggle />

        {user && (
          <DropdownMenu>
            <DropdownMenuTrigger render={
              <Button variant="ghost" className="px-2">
                <div className="flex size-7 items-center justify-center rounded-full bg-primary-soft text-xs font-medium text-primary">
                  {getInitials(user.name)}
                </div>
                <span className="hidden max-w-40 truncate md:block">{user.name}</span>
                <ChevronDown className="text-muted-foreground" />
              </Button>
            } />

            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuGroup>
                <DropdownMenuLabel className="flex flex-col px-2.5 py-2">
                  <span className="truncate text-sm font-medium text-foreground">{user.name}</span>
                  <span className="truncate">{user.email}</span>
                </DropdownMenuLabel>
              </DropdownMenuGroup>

              <DropdownMenuSeparator />

              <DropdownMenuItem onClick={logout} className="cursor-pointer">
                <LogOut className="text-muted-foreground" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </header>
  );
}