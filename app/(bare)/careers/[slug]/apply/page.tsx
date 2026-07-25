import { Navbar } from "@/app/careers/components/Navbar";
import { Footer } from "@/app/careers/components/Footer";
import { ApplicationForm } from "@/app/careers/components/ApplicationForm";

export const metadata = {
  title: "Submit Job Application",
};

interface ApplicationPageProps {
  params: Promise<{ slug: string }>;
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
