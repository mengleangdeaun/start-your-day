import DepartmentMission from "../../(bare)/staff-orientation/components/department-mission";

export const metadata = {
  title: "Department Mission",
};

export default function DepartmentMissionPage() {
  return (
    <div className="w-full min-h-screen bg-background">
      <DepartmentMission />
    </div>
  );
}
