import Link from "next/link";
import { ChevronRight, type LucideIcon } from "lucide-react";

/** The icon in front of a link of the welcome page. The link needs the class "group". */
export const iconBoxClass =
  "flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground transition-colors duration-120 group-hover:bg-primary-soft group-hover:text-primary";

export const sideRowClass = "flex min-h-16 items-center gap-3 rounded-lg px-3 py-2";

/** A row in the panels on the right of the welcome page */
export function SideLink({ href, icon: Icon, title, note, noteLang, children }: {
  href: string;
  icon: LucideIcon;
  title: string;
  note: string;
  noteLang?: string;
  /** In front of the arrow */
  children?: React.ReactNode;
}) {
  return (
    <Link href={href} className={`group ${sideRowClass} hover:bg-accent`}>
      <span className={iconBoxClass}>
        <Icon aria-hidden className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{title}</span>
        <span lang={noteLang} className="block truncate text-xs text-muted-foreground">
          {note}
        </span>
      </span>
      {children}
      <ChevronRight aria-hidden className="size-4 shrink-0 text-muted-foreground" />
    </Link>
  );
}
