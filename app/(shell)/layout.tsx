import Header from "@/components/layout/header";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/side-bar";

export default function ShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider className="h-svh overflow-hidden">
      <AppSidebar />
      <SidebarInset className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Header />
        {/* The sides grow on a wide screen, so that the content stays at most 90rem wide: enough for our
            largest tables. pt-3.5 puts the page title at the same height as the menu search */}
        <main className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 sm:px-[max(1.5rem,(100%-90rem)/2)] md:pt-3.5">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
