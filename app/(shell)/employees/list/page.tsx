import { Suspense } from "react";
import EmployeeListPage from "./EmployeeListPage";

export const metadata = {
  title: "Employee List",
};

export default function Page() {
  return (
    <Suspense>
      <EmployeeListPage />
    </Suspense>
  );
}
