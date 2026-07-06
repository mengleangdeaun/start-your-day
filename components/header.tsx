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

export default function Header() {
  const breadcrumbs = useBreadcrumbsValue();

  return (
    <header className="sticky! top-0 z-10 bg-background flex flex-row items-center justify-between px-4 h-14 border-b border-border shrink-0">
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
    </header>
  );
}