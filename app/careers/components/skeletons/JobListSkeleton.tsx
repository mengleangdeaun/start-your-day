import { Skeleton } from "@/components/ui/skeleton";

export default function JobListSkeleton() {
  return (
    <div className="divide-y rounded-xl bg-card">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="space-y-2.5 p-5">
          <Skeleton className="h-5 w-1/2 sm:w-1/3" />
          <Skeleton className="h-4 w-3/4 sm:w-1/2" />
        </div>
      ))}
    </div>
  );
}
