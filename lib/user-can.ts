import type { User } from "@/app/actions/auth-actions";

/** Any one of the permissions is enough. */
export function userCan(user: Pick<User, "roles" | "permissions"> | null, permission: string | string[]) {
  if (!user) return false;
  if (user.roles.some(({ slug }) => slug === "super-admin")) return true;
  return [permission].flat().some((slug) => user.permissions.includes(slug));
}
