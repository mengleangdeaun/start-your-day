const SITE = "http://portal.invalid";

/** The page to open after signing in. It comes from the address, so it must never lead to another site. */
export function safePath(from: string | null) {
  if (!from || !URL.canParse(from, SITE)) return "/";
  const { origin, pathname, search } = new URL(from, SITE);
  // "/.//evil.com" stays on this site, but its path is "//evil.com", which does not
  if (origin !== SITE || pathname.startsWith("//") || /^\/(login|api)(\/|$)/.test(pathname)) return "/";
  return pathname + search;
}
