import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET(request: Request) {
  const cookieStore = await cookies();
  cookieStore.delete("auth_token");

  const { searchParams } = new URL(request.url);
  const message = searchParams.get("message") || "";
  
  // Construct the redirect URL with optional messages (e.g. session expired)
  const loginUrl = new URL("/login", request.url);
  if (message) {
    loginUrl.searchParams.set("message", message);
  }

  return NextResponse.redirect(loginUrl);
}
