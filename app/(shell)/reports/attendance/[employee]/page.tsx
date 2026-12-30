import { Suspense } from "react";
import { notFound } from "next/navigation";
import EmployeeReportPage from "./EmployeeReportPage";

export const metadata = {
  title: "Attendance Report",
};

export default async function Page({ params }: { params: Promise<{ employee: string }> }) {
  const { employee } = await params;
  if (!/^\d+$/.test(employee)) notFound();
  return (
    <Suspense>
      <EmployeeReportPage id={Number(employee)} />
    </Suspense>
  );
}
