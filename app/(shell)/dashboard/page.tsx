import { PermissionGuard } from "@/components/shared/permission-guard";

import DashboardPage from "./DashboardPage";

export const metadata = {
  title: "Dashboard",
};

export default function Page() {
  return (
    <PermissionGuard permission="view_hr_dashboard">
      <DashboardPage />
    </PermissionGuard>
  );
}
