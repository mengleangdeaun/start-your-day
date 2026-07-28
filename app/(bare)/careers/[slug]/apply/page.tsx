import type { Metadata } from "next";
import { Navbar } from "@/app/careers/components/Navbar";
import { Footer } from "@/app/careers/components/Footer";
import { ApplicationForm } from "@/app/careers/components/ApplicationForm";

interface ApplicationPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ApplicationPageProps): Promise<Metadata> {
  const { slug } = await params;
  const formattedSlug = slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

  return {
    title: `Apply for ${formattedSlug} — Start Your Day`,
    description: `Submit your job application for ${formattedSlug}. Fill in your personal details, upload your CV, and complete the assessment.`,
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
