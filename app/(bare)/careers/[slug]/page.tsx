import type { Metadata } from "next";
import { QueryClient, dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { Navbar } from "@/app/careers/components/Navbar";
import { Footer } from "@/app/careers/components/Footer";
import { JobDetail } from "@/app/careers/components/JobDetail";
import { getPublicJobAction } from "@/app/actions/career-actions";

interface JobDetailPageProps {
  params: Promise<{ slug: string }>;
}

export const revalidate = 60;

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
  const queryClient = new QueryClient();

  await queryClient.prefetchQuery({
    queryKey: ["public_careers_job", slug],
    queryFn: async () => {
      const res = await getPublicJobAction(slug);
      if (!res.success) return null;
      return res.data;
    },
  });

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <HydrationBoundary state={dehydrate(queryClient)}>
          <JobDetail slug={slug} />
        </HydrationBoundary>
      </main>
      <Footer />
    </div>
  );
}

