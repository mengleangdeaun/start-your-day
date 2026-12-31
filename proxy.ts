import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Define public paths that don't require authentication
const PUBLIC_PATHS = [
  "/login",
  "/careers",
  "/test",
  "/services",
  "/images",
  "/fonts",
  "/vector",
];

export function proxy(request: NextRequest) {
  const token = request.cookies.get("auth_token")?.value;
  const { pathname, search } = request.nextUrl;

  const isPublicPath = PUBLIC_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  );

  // If the path is /login and we have a valid-looking session token, redirect to Home /
  if (pathname.startsWith("/login") && token) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // If the path is a protected page and we don't have a session token, redirect to /login
  if (!isPublicPath && !token) {
    const loginUrl = new URL("/login", request.url);
    // Keep track of redirect URL if they tried to access a deep link
    if (pathname !== "/") {
      loginUrl.searchParams.set("from", pathname + search);
    }
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

// Apply proxy to all pages except API routes, static files, next assets, images, and typical metadata
export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|ttf|woff2?)$).*)",
  ],
};
