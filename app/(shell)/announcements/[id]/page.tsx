import { notFound } from "next/navigation";
import AnnouncementViewPage from "../components/announcement-view";

export const metadata = {
  title: "Announcement",
};

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();
  return <AnnouncementViewPage id={Number(id)} />;
}
