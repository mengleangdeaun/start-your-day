import { Skeleton } from "@/components/ui/skeleton";

export default function QuizEngineSkeleton() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="space-y-5 rounded-xl bg-card p-5 sm:p-6">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    </div>
  );
}
