"use client";

import { PageHeaderComposed } from "@/components/page-header";
import { PermissionGuard } from "@/components/shared/permission-guard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/use-auth";
import { useBreadcrumbs } from "@/lib/breadcrumb-context";
import { ByEmployeeTab } from "./components/by-employee-tab";
import { ByTimeTab } from "./components/by-time-tab";
import { useReportAddress } from "./components/report-address";
import { reportPermissions } from "./report";

export default function AttendanceReportPage() {
  return (
    <PermissionGuard permission={Object.values(reportPermissions)}>
      <AttendanceReport />
    </PermissionGuard>
  );
}

function AttendanceReport() {
  useBreadcrumbs([{ label: "Home", href: "/" }, { label: "Reports" }, { label: "Attendance Report" }]);
  const { hasPermission } = useAuth();
  const address = useReportAddress();

  const tabs = [
    hasPermission([reportPermissions.totals, reportPermissions.events]) && {
      value: "employee",
      label: "By employee",
      content: <ByEmployeeTab />,
    },
    hasPermission(reportPermissions.feed) && { value: "time", label: "By time", content: <ByTimeTab /> },
  ].filter((tab) => tab !== false);
  const current = tabs.find(({ value }) => value === address.tab) ?? tabs[0];

  return (
    <div className="flex flex-col gap-0">
      <PageHeaderComposed
        title="Attendance Report"
        description="Days, hours and lateness of each employee, and what they did."
      />
      <Tabs value={current.value} onValueChange={(tab) => address.change({ tab })} className="gap-4">
        {tabs.length > 1 && (
          <TabsList aria-label="Report">
            {tabs.map(({ value, label }) => (
              <TabsTrigger key={value} value={value}>
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        )}
        {tabs.map(({ value, content }) => (
          <TabsContent key={value} value={value}>
            {content}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
