import { Navbar } from "@/app/careers/components/Navbar";
import { Footer } from "@/app/careers/components/Footer";
import { JobList } from "@/app/careers/components/JobList";

export const metadata = {
  title: "Careers & Open Vacancies",
  description: "Browse open job vacancies and apply to join the team at Start Your Day.",
};

export default function CareersPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <JobList />
      </main>
      <Footer />
    </div>
  );
}
