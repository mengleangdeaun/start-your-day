import localFont from "next/font/local";
import { Geist_Mono, Kantumruy_Pro } from "next/font/google";
import "./globals.css";
import Providers from "@/components/providers";
import { DisableDevTools } from "@/components/disable-devtools";
import { cn } from "@/lib/utils";
import { getCurrentUserAction } from "@/app/actions/auth-actions";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const googleSans = localFont({
  src: [
    { path: "../public/fonts/GoogleSans-Regular.ttf", weight: "400", style: "normal" },
    { path: "../public/fonts/GoogleSans-Italic.ttf", weight: "400", style: "italic" },
    { path: "../public/fonts/GoogleSans-Medium.ttf", weight: "500", style: "normal" },
    { path: "../public/fonts/GoogleSans-MediumItalic.ttf", weight: "500", style: "italic" },
    { path: "../public/fonts/GoogleSans-SemiBold.ttf", weight: "600", style: "normal" },
    { path: "../public/fonts/GoogleSans-SemiBoldItalic.ttf", weight: "600", style: "italic" },
    { path: "../public/fonts/GoogleSans-Bold.ttf", weight: "700", style: "normal" },
    { path: "../public/fonts/GoogleSans-BoldItalic.ttf", weight: "700", style: "italic" },
  ],
  variable: "--font-sans",
});

const kantumruyPro = Kantumruy_Pro({
  subsets: ["khmer"],
  variable: "--font-khmer",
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
      className={cn("antialiased font-sans", googleSans.variable, kantumruyPro.variable, fontMono.variable)}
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



