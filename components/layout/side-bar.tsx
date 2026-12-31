"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, CornerDownLeft, Search, X } from "lucide-react";
import logoLandscape from "@/app/assets/logo-landscape.svg";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { isCurrent, navGroups, searchMenu, topLinks, type NavGroup } from "@/components/layout/navigation";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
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

/** The page that Enter opens */
function EnterHint() {
  return <CornerDownLeft aria-hidden className="ml-auto text-muted-foreground" />;
}

interface MenuGroupProps extends NavGroup {
  /** The pages that match the search, best first. Null without a search. */
  found: ReturnType<typeof searchMenu> | null;
  onNavigate: () => void;
}

function MenuGroup({ title, icon: Icon, items, found, onNavigate }: MenuGroupProps) {
  const pathname = usePathname();
  const { hasPermission } = useAuth();
  const isActive = items.some((item) => isCurrent(item.url, pathname));
  const [isOpenByUser, setIsOpen] = useState(isActive);
  // Search results are always in view. The user's own choice comes back after the search.
  const isOpen = found !== null || isOpenByUser;

  // Open the group when the user goes to one of its pages
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    if (isActive) setIsOpen(true);
  }

  const visibleItems = items.filter((item) => (found ? found.includes(item) : hasPermission(item.permission)));
  if (visibleItems.length === 0) return null;

  return (
    <SidebarMenuItem>
      {/* A closed group is highlighted when the current page is inside it */}
      <SidebarMenuButton isActive={isActive && !isOpen} aria-expanded={isOpen} onClick={() => !found && setIsOpen(!isOpen)}>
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
                  <Link href={item.url} onNavigate={onNavigate}>
                    <span>{item.title}</span>
                    {found?.[0] === item && <EnterHint />}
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
  const router = useRouter();
  const { hasPermission } = useAuth();
  const { isMobile, setOpen, setOpenMobile } = useSidebar();
  const [search, setSearch] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const canOpen = ({ permission }: { permission?: string[] }) => !permission || hasPermission(permission);
  const found = search.trim() ? searchMenu(search).filter(canOpen) : null;

  const handleNavigate = () => {
    setSearch("");
    // On phones the menu covers the page
    setOpenMobile(false);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k" || !(event.ctrlKey || event.metaKey) || event.shiftKey || event.altKey) return;
      // A text editor has its own use for these keys, and an open window keeps the focus
      const isWriting = event.target instanceof HTMLElement && event.target.isContentEditable;
      if (event.defaultPrevented || isWriting || document.querySelector("[role=dialog]")) return;

      event.preventDefault();
      if (isMobile) return setOpenMobile(true);
      setOpen(true);
      // The closed sidebar is beside the screen: scrolling to it would move the page
      inputRef.current?.focus({ preventScroll: true });
      inputRef.current?.select();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobile, setOpen, setOpenMobile]);

  return (
    <Sidebar>
      <SidebarHeader className="h-16 items-start justify-center border-b px-4">
        <Link href="/" aria-label="Home" onNavigate={handleNavigate}>
          <Image src={logoLandscape} alt="SCC Group" className="h-9 w-auto select-none" priority />
        </Link>
      </SidebarHeader>
      <form
        role="search"
        className="relative px-4 pt-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (!found?.length) return;
          router.push(found[0].url);
          handleNavigate();
        }}
      >
        <Search aria-hidden className="pointer-events-none absolute left-7 bottom-2.5 size-4 text-muted-foreground pointer-coarse:bottom-3.5" />
        <SidebarInput
          ref={inputRef}
          className="h-9 px-9"
          aria-label="Search menu"
          aria-keyshortcuts="Control+K Meta+K"
          placeholder="Search menu..."
          autoComplete="off"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== "Escape" || !search) return;
            // On phones, Escape would also close the menu
            event.stopPropagation();
            setSearch("");
          }}
        />
        {search ? (
          <button
            type="button"
            aria-label="Clear search"
            className="absolute right-7 bottom-2.5 text-muted-foreground hover:text-foreground pointer-coarse:bottom-3.5"
            onClick={() => { setSearch(""); inputRef.current?.focus(); }}
          >
            <X className="size-4" />
          </button>
        ) : (
          <kbd aria-hidden className="pointer-events-none absolute right-7 bottom-2.5 text-xs text-muted-foreground pointer-coarse:hidden">
            Ctrl K
          </kbd>
        )}
      </form>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu</SidebarGroupLabel>
          <p role="status" className={found?.length === 0 ? "px-3 py-2 text-sm text-muted-foreground" : "sr-only"}>
            {found && (found.length ? `${found.length} ${found.length === 1 ? "page" : "pages"} found` : "No pages found.")}
          </p>
          <SidebarGroupContent>
            <SidebarMenu className="gap-0.5">
              {(found ? topLinks.filter((item) => found.includes(item)) : topLinks.filter(canOpen)).map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton
                    isActive={isCurrent(item.url, pathname)}
                    render={
                      <Link href={item.url} onNavigate={handleNavigate}>
                        <item.icon />
                        <span>{item.title}</span>
                        {found?.[0] === item && <EnterHint />}
                      </Link>
                    }
                  />
                </SidebarMenuItem>
              ))}

              {navGroups.map((group) => (
                <MenuGroup key={group.title} {...group} found={found} onNavigate={handleNavigate} />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
