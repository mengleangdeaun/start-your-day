import Image from "next/image";
import { CalendarClock, GraduationCap, UserCheck } from "lucide-react";
import { ModeToggle } from "@/components/mode-toggle";
import logoLandscape from "@/app/assets/logo-landscape.svg";

const HIGHLIGHTS = [
  { icon: CalendarClock, title: "Attendance and activity", body: "Follow daily records and review staff activity." },
  { icon: UserCheck, title: "Hiring", body: "Manage job postings, candidates, interviews and quizzes." },
  { icon: GraduationCap, title: "Training", body: "Keep learning resources in one place for every team." },
];

/** One panel in the middle of the page, as in the CRM: the form, and from 1024px up what the portal is for. */
export function LoginLayout({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background sm:p-6 lg:p-10">
      {/* On a phone the panel is the whole screen */}
      <div className="grid min-h-dvh w-full max-w-md bg-card p-2 sm:min-h-0 sm:rounded-2xl lg:min-h-160 lg:max-w-5xl lg:grid-cols-2">
        <div className="flex min-w-0 flex-col px-4 py-4 sm:px-8 sm:py-6">
          <header className="flex items-center justify-between gap-2">
            <Image src={logoLandscape} alt="SCC Group" className="h-9 w-auto select-none" priority />
            <ModeToggle />
          </header>

          <main className="mx-auto my-auto flex w-full max-w-sm flex-col gap-6 py-10">
            <div className="flex flex-col gap-2">
              <h1 className="text-2xl font-semibold text-balance">{title}</h1>
              <p className="text-sm text-muted-foreground">{description}</p>
            </div>
            {children}
          </main>

          <footer className="text-center text-xs text-muted-foreground">
            © {new Date().getFullYear()} SCC Group. All rights reserved.
          </footer>
        </div>

        <aside className="hidden flex-col justify-center rounded-xl bg-muted p-10 lg:flex xl:p-12">
          <p className="text-3xl font-semibold text-balance">Keep Doing, Keep Creating.</p>
          <ul className="mt-8 flex flex-col gap-5 border-t pt-8">
            {HIGHLIGHTS.map(({ icon: Icon, title: heading, body }) => (
              <li key={heading} className="flex gap-3 text-sm">
                <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />
                <div>
                  <p className="font-medium">{heading}</p>
                  <p className="text-muted-foreground">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
