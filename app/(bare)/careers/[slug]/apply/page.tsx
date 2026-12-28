import type { Metadata } from "next";
import { Navbar } from "@/app/careers/components/Navbar";
import { Footer } from "@/app/careers/components/Footer";
import { ApplicationForm } from "@/app/careers/components/ApplicationForm";
import { getPublicJobAction } from "@/app/actions/career-actions";

interface ApplicationPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ApplicationPageProps): Promise<Metadata> {
  const { slug } = await params;
  const title = (await getPublicJobAction(slug)).data?.title;
  if (!title) return { title: "Careers | SCC Group" };

  return {
    title: `Apply for ${title} | SCC Group Careers`,
    description: `Apply for the ${title} position at SCC Group.`,
  };
}

export default async function ApplicationPage({ params }: ApplicationPageProps) {
  const { slug } = await params;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <ApplicationForm slug={slug} />
      </main>
      <Footer />
    </div>
  );
}
