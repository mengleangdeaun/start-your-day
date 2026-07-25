import { Navbar } from "@/app/careers/components/Navbar";
import { Footer } from "@/app/careers/components/Footer";
import { JobDetail } from "@/app/careers/components/JobDetail";

export const metadata = {
  title: "Job Vacancy Specification",
};

interface JobDetailPageProps {
  params: Promise<{ slug: string }>;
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
