import AboutUsPage from "../../(bare)/staff-orientation/page";

export default function DepartmentMissionPage() {
  return (
    <div className="w-full min-h-screen bg-background flex items-center justify-center">
      <main className="w-full mx-auto flex-1 flex flex-col items-center justify-center overflow-y-auto no-scrollbar">
        <AboutUsPage />
      </main>
    </div>
  );
}
