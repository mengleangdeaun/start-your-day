import { Suspense } from "react";
import AttendanceReportPage from "./AttendanceReportPage";

export const metadata = {
  title: "Attendance Report",
};

export default function Page() {
  return (
    <Suspense>
      <AttendanceReportPage />
    </Suspense>
  );
}
