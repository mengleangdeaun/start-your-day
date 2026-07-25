import { Navbar } from "@/app/careers/components/Navbar";
import { Footer } from "@/app/careers/components/Footer";
import { QuizEngine } from "@/app/careers/components/QuizEngine";

export const metadata = {
  title: "Online Capacity Assessment | Start Your Day Careers",
};

interface QuizPageProps {
  params: Promise<{ token: string }>;
}

export default async function QuizPage({ params }: QuizPageProps) {
  const { token } = await params;

  return (
    <div className="flex min-h-screen flex-col bg-background select-none">
      <Navbar />
      <main className="flex-1">
        <QuizEngine token={token} />
      </main>
      <Footer />
    </div>
  );
}
