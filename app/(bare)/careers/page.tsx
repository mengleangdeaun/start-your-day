import { QueryClient, dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { Navbar } from "@/app/careers/components/Navbar";
import { Footer } from "@/app/careers/components/Footer";
import { JobList } from "@/app/careers/components/JobList";
import { getPublicJobsAction } from "@/app/actions/career-actions";

export const metadata = {
  title: "Careers | SCC Group",
  description: "Browse open job vacancies and apply to join the team at SCC Group.",
};

export const revalidate = 60;

export default async function CareersPage() {
  const queryClient = new QueryClient();

  await queryClient.prefetchQuery({
    queryKey: ["public_careers_jobs"],
    queryFn: async () => {
      const res = await getPublicJobsAction();
      if (!res.success) throw new Error(res.error);
      return res.data || [];
    },
  });

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <HydrationBoundary state={dehydrate(queryClient)}>
          <JobList />
        </HydrationBoundary>
      </main>
      <Footer />
    </div>
  );
}

