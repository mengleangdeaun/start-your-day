import localFont from "next/font/local";
import { Geist_Mono } from "next/font/google";
import "./globals.css";
import Providers from "@/components/providers";
import { DisableDevTools } from "@/components/disable-devtools";
import { cn } from "@/lib/utils";
import { getCurrentUserAction } from "@/app/actions/auth-actions";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// Latin and Khmer in one variable file
const interKhmer = localFont({
  src: "../public/fonts/InterKhmerLooped.woff2",
  weight: "100 900",
  variable: "--font-inter-khmer",
});

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const hasToken = cookieStore.has("auth_token");
  let user = null;

  if (hasToken) {
    user = await getCurrentUserAction();
    if (!user) {
      // The cookie was present but invalid/expired. 
      // Redirect to logout API route handler to clear the cookie and redirect back to login.
      redirect("/api/auth/logout?message=Session%20expired.%20Please%20log%20in%20again.");
    }
  }

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("antialiased font-sans", interKhmer.variable, fontMono.variable)}
    >
      <body>
        <Providers initialUser={user}>
          <DisableDevTools />
          {children}
        </Providers>
      </body>
    </html>
  );
}



