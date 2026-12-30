import { notFound } from "next/navigation";
import { getRecordType, isRecordSlug } from "../records";
import { RecordsPage } from "../components/records-page";

interface Props {
  params: Promise<{ type: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { type } = await params;
  return { title: isRecordSlug(type) ? getRecordType(type).title : "Not found" };
}

export default async function Page({ params }: Props) {
  const { type } = await params;
  if (!isRecordSlug(type)) notFound();
  // The key starts each type with its own search and page
  return <RecordsPage key={type} slug={type} />;
}
