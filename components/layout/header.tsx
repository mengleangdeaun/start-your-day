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
import { LogOut, ChevronDown, Shield } from "lucide-react";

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
    <header className="bg-sidebar flex flex-row items-center justify-between px-4 h-14 border-b border-border shrink-0">
      <div className="flex items-center gap-3">
        {/* Sidebar trigger */}
        <SidebarTrigger className="-ml-2" />

        {/* Breadcrumbs — only shown when a page provides them */}
        {breadcrumbs.length > 0 && (
          <Breadcrumb>
            <BreadcrumbList>
              {breadcrumbs.map((segment, index) => {
                const isLast = index === breadcrumbs.length - 1;
                return (
                  <React.Fragment key={segment.label}>
                    <BreadcrumbItem>
                      {isLast || !segment.href ? (
                        <BreadcrumbPage>{segment.label}</BreadcrumbPage>
                      ) : (
                        <BreadcrumbLink render={<Link href={segment.href as any} />}>
                          {segment.label}
                        </BreadcrumbLink>
                      )}
                    </BreadcrumbItem>
                    {!isLast && <BreadcrumbSeparator />}
                  </React.Fragment>
                );
              })}
            </BreadcrumbList>
          </Breadcrumb>
        )}
      </div>

      {/* User Session Settings & Profile */}
      <div className="flex items-center gap-3">
        <ModeToggle />
        
        {user && (
          <DropdownMenu>
            <DropdownMenuTrigger render={
              <Button variant="ghost" className="flex items-center hover:bg-transparent gap-2 h-9 px-2">
                <div className="w-7 h-7 rounded-full bg-linear-to-tr from-primary to-indigo-600 flex items-center justify-center text-[11px] font-bold text-white select-none">
                  {getInitials(user.name)}
                </div>
                <div className="hidden md:flex flex-col items-start text-left leading-tight">
                  <span className="text-xs font-semibold max-w-30 truncate">{user.name}</span>
                </div>
                <ChevronDown className="h-3 w-3 opacity-60" />
              </Button>
            } />

            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuGroup>
                <DropdownMenuLabel className="flex flex-col gap-0.5 p-3">
                  <span className="text-sm font-semibold truncate leading-none">{user.name}</span>
                  <span className="text-xs text-muted-foreground truncate leading-none mt-1 font-normal">
                    {user.email}
                  </span>
                </DropdownMenuLabel>
              </DropdownMenuGroup>

              <DropdownMenuSeparator />

              <DropdownMenuItem 
                onClick={logout}
                className="text-destructive focus:bg-destructive/10 focus:text-destructive cursor-pointer flex items-center justify-between"
              >
                <span>Sign Out</span>
                <LogOut className="h-4 w-4" />
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </header>
  );
}