import { cache } from "react";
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

// The title and the page need the same job
const getJob = cache(getPublicJobAction);

export async function generateMetadata({ params }: JobDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const title = (await getJob(slug)).data?.title;
  if (!title) return { title: "Careers | SCC Group" };

  return {
    title: `${title} | SCC Group Careers`,
    description: `Read about the ${title} position at SCC Group and apply online.`,
  };
}

export default async function JobDetailPage({ params }: JobDetailPageProps) {
  const { slug } = await params;
  const queryClient = new QueryClient();

  await queryClient.prefetchQuery({
    queryKey: ["public_careers_job", slug],
    queryFn: async () => {
      const res = await getJob(slug);
      if (res.status === 404) return null;
      if (!res.success) throw new Error(res.error);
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

