import { notFound } from "next/navigation";
import EmployeeDetailsPage from "./EmployeeDetailsPage";

export const metadata = {
  title: "Employee Details",
};

export default async function Page({ params }: { params: Promise<{ ulid: string }> }) {
  const { ulid } = await params;
  if (!/^[0-9a-z]{26}$/i.test(ulid)) notFound();
  return <EmployeeDetailsPage ulid={ulid} />;
}
