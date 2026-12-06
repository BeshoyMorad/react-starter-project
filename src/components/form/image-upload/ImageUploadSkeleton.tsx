import { Skeleton } from '@/components/ui/skeleton';

export function ImageUploadSkeleton() {
  return (
    <div className="flex items-center gap-2">
      <Skeleton className="size-24 rounded-full" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-5 w-24 rounded" />
        <Skeleton className="h-5 w-60 rounded" />
      </div>
    </div>
  );
}
