"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight } from "lucide-react";
import logoLandscape from "@/app/assets/logo-landscape.svg";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { dashboardLink, isCurrent, navGroups, type NavGroup } from "@/components/layout/navigation";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";

/** Opens and closes the list under a menu group. */
function NavCollapse({ open, children }: { open: boolean; children: React.ReactNode }) {
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeInOut" }}
          className="overflow-hidden"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function NavChevron({ open }: { open: boolean }) {
  return (
    <ChevronRight className={cn("ml-auto text-muted-foreground transition-transform duration-120", open && "rotate-90")} />
  );
}

function MenuGroup({ title, icon: Icon, items }: NavGroup) {
  const pathname = usePathname();
  const { hasPermission } = useAuth();
  const isActive = items.some((item) => isCurrent(item.url, pathname));
  const [isOpen, setIsOpen] = useState(isActive);

  // Open the group when the user goes to one of its pages
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    if (isActive) setIsOpen(true);
  }

  const visibleItems = items.filter((item) => hasPermission(item.permission));
  if (visibleItems.length === 0) return null;

  return (
    <SidebarMenuItem>
      {/* A closed group is highlighted when the current page is inside it */}
      <SidebarMenuButton isActive={isActive && !isOpen} aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>
        <Icon />
        <span>{title}</span>
        <NavChevron open={isOpen} />
      </SidebarMenuButton>
      <NavCollapse open={isOpen}>
        <SidebarMenuSub>
          {visibleItems.map((item) => (
            <SidebarMenuSubItem key={item.url}>
              <SidebarMenuSubButton
                isActive={isCurrent(item.url, pathname)}
                render={
                  <Link href={item.url}>
                    <span>{item.title}</span>
                  </Link>
                }
              />
            </SidebarMenuSubItem>
          ))}
        </SidebarMenuSub>
      </NavCollapse>
    </SidebarMenuItem>
  );
}

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar>
      <SidebarHeader className="h-16 items-center justify-center border-b px-6">
        <Image src={logoLandscape} alt="SCC Group" className="h-9 w-auto select-none" priority />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={isCurrent(dashboardLink.url, pathname)}
                  render={
                    <Link href={dashboardLink.url}>
                      <dashboardLink.icon />
                      <span>{dashboardLink.title}</span>
                    </Link>
                  }
                />
              </SidebarMenuItem>

              {navGroups.map((group) => (
                <MenuGroup key={group.title} {...group} />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
