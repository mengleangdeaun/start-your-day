import { notFound } from "next/navigation";
import AnnouncementEditorPage from "../../components/announcement-editor";

export const metadata = {
  title: "Edit Announcement",
};

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  return <AnnouncementEditorPage id={Number(id)} />;
}
