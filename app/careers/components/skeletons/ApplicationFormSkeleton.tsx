import { Skeleton } from "@/components/ui/skeleton";

export default function ApplicationFormSkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <Skeleton className="h-5 w-40" />
      <Skeleton className="h-9 w-2/3" />
      <div className="space-y-5 rounded-xl bg-card p-5 sm:p-6">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-9 w-full" />
      </div>
    </div>
  );
}
