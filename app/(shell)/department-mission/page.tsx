"use client";

import DepartmentMission from "../../(bare)/staff-orientation/components/department-mission";
import { PermissionGuard } from "@/components/shared/permission-guard";

export default function DepartmentMissionPage() {
  return (
    <PermissionGuard permission={["view_department_mission", "manage_department_mission"]}>
      <div className="w-full min-h-screen bg-background">
        <DepartmentMission />
      </div>
    </PermissionGuard>
  );
}

