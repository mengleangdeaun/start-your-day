import type { Metadata } from "next";
import { Navbar } from "@/app/careers/components/Navbar";
import { Footer } from "@/app/careers/components/Footer";
import { JobDetail } from "@/app/careers/components/JobDetail";

interface JobDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: JobDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const formattedSlug = slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

  return {
    title: `${formattedSlug} — Career Opportunity`,
    description: `Apply for ${formattedSlug} position at Start Your Day. Explore job requirements and submit your application online.`,
  };
}

export default async function JobDetailPage({ params }: JobDetailPageProps) {
  const { slug } = await params;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <JobDetail slug={slug} />
      </main>
      <Footer />
    </div>
  );
}
