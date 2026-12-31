import { navGroups, type NavItem } from "@/components/layout/navigation";

export const MAX_SHORTCUTS = 8;
const START_COUNT = 6;

/** Forms that open by themselves, next to the pages of their menu group */
const actions: Record<string, NavItem[]> = {
  "Employee Records": [{ title: "Add Employee", url: "/employees/list/new", permission: ["manage_employees"] }],
  Company: [{ title: "New Announcement", url: "/announcements/new", permission: ["manage_announcements"] }],
};

/** Everything that can be a shortcut */
export const shortcutGroups = navGroups.map((group) => ({
  ...group,
  items: [...group.items, ...(actions[group.title] ?? [])],
}));

export const shortcuts = new Map(
  shortcutGroups.flatMap(({ title: group, icon, items }) => items.map((item) => [item.url, { ...item, group, icon }]))
);

/** Daily work. The rest of the menu fills the places of pages someone may not open. */
const firstUrls = [
  "/employees/list",
  "/attendance",
  "/leave/requests",
  "/talent/candidates",
  "/announcements",
  "/employees/list/new",
  "/reports/attendance",
  "/talent/interviews",
];
/** These two are on the welcome page anyway */
const alwaysShown = ["/staff-orientation", "/department-mission"];

type CanOpen = (permission: string[]) => boolean;

export const startShortcuts = (canOpen: CanOpen) =>
  [...new Set([...firstUrls, ...shortcuts.keys()])]
    .filter((url) => !alwaysShown.includes(url) && canOpen(shortcuts.get(url)!.permission))
    .slice(0, START_COUNT);

export const shortcutCookie = (userId: number) => `quick_menu_${userId}`;

/** `saved` is the cookie. A page that is gone or no longer allowed drops out. */
export function readShortcuts(saved: string | undefined, canOpen: CanOpen) {
  const chosen = [...new Set(saved?.split(","))].filter((url) => {
    const shortcut = shortcuts.get(url);
    return shortcut && canOpen(shortcut.permission);
  });
  return chosen.length > 0 ? chosen.slice(0, MAX_SHORTCUTS) : startShortcuts(canOpen);
}

/** `newest` is the name of the person who asked last */
export const waitingNote = (total: number, newest: string) =>
  total === 0 ? "Nobody is waiting" : total === 1 ? newest : `${newest} and ${total - 1} more`;

export const greeting = (hour: number) =>
  hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
