import { Suspense } from "react";
import { cookies } from "next/headers";
import { BookOpen, Target } from "lucide-react";

import { getCurrentUser } from "@/lib/current-user";
import { userCan } from "@/lib/user-can";
import { cn } from "@/lib/utils";
import { PageHeaderComposed } from "@/components/page-header";

import { QuickMenu } from "./components/quick-menu";
import { SideLink } from "./components/side-link";
import { WaitingForYou, WaitingLoading, waitingKinds } from "./components/waiting-for-you";
import { greeting, readShortcuts, shortcutCookie } from "./quick-menu";

export const metadata = {
  title: "Home",
};

const inCambodia = (options: Intl.DateTimeFormatOptions) =>
  new Date().toLocaleString("en-US", { timeZone: "Asia/Phnom_Penh", ...options });

export default async function Home() {
  const user = await getCurrentUser();
  // The layout sends them to the login page
  if (!user) return null;

  const canOpen = (permission: string | string[]) => userCan(user, permission);
  const shortcuts = readShortcuts((await cookies()).get(shortcutCookie(user.id))?.value, canOpen);
  const waiting = waitingKinds.filter(({ permission }) => canOpen(permission));

  return (
    <>
      <PageHeaderComposed
        title={`${greeting(Number(inCambodia({ hour: "2-digit", hourCycle: "h23" })))}, ${user.name}`}
        description={
          <>
            <span className="block">{inCambodia({ weekday: "long", month: "long", day: "numeric", year: "numeric" })}</span>
            <span lang="km" className="mt-2 block text-foreground">
              សូមស្វាគមន៍មកកាន់ប្រព័ន្ធព័ត៌មានបុគ្គលិក SCC Group
            </span>
            <span className="block">&ldquo;Keep Doing, Keep Creating.&rdquo;</span>
          </>
        }
      />

      {/* On a phone one below the other, on a computer the shortcuts are on the left of the other two */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[auto_1fr]">
        {waiting.length > 0 && (
          <Panel title="Waiting for you" className="lg:col-start-2">
            <Suspense fallback={<WaitingLoading rows={waiting.length} />}>
              <WaitingForYou kinds={waiting} />
            </Suspense>
          </Panel>
        )}

        <div className="min-w-0 lg:col-start-1 lg:row-span-2 lg:row-start-1">
          {shortcuts.length > 0 ? (
            <QuickMenu key={user.id} userId={user.id} saved={shortcuts} />
          ) : (
            <p className="max-w-prose rounded-xl bg-card p-5 text-sm text-muted-foreground">
              There are no HR pages for your account yet. If you need one, ask the HR team.
            </p>
          )}
        </div>

        <Panel title="About SCC Group" className="lg:col-start-2">
          <SideLink
            href="/staff-orientation"
            icon={BookOpen}
            title="Staff Orientation"
            note="ការណែនាំបុគ្គលិកថ្មី"
            noteLang="km"
          />
          {canOpen(["view_department_mission", "manage_department_mission"]) && (
            <SideLink
              href="/department-mission"
              icon={Target}
              title="Department Missions"
              note="បេសកកម្មនាយកដ្ឋាន"
              noteLang="km"
            />
          )}
        </Panel>
      </div>
    </>
  );
}

function Panel({ title, className, children }: { title: string; className?: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className={cn("min-w-0 space-y-3", className)}>
      <h2 className="flex h-9 items-center font-semibold">{title}</h2>
      <div className="rounded-xl bg-card p-2">{children}</div>
    </section>
  );
}
