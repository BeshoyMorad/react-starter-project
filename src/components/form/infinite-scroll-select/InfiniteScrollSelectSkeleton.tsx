import { Skeleton } from '@/components/ui/skeleton';

export function InfiniteScrollSelectSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      <Skeleton className="h-4 w-28 rounded" />
      <Skeleton className="h-14 w-full rounded-lg" />
    </div>
  );
}
