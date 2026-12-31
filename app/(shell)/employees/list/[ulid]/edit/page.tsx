import { notFound } from "next/navigation";
import EmployeeEditorPage from "../../components/employee-editor";

export const metadata = {
  title: "Edit Employee",
};

export default async function Page({ params }: { params: Promise<{ ulid: string }> }) {
  const { ulid } = await params;
  if (!/^[0-9a-z]{26}$/i.test(ulid)) notFound();
  return <EmployeeEditorPage ulid={ulid} />;
}
