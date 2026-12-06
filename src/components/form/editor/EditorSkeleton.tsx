import { Skeleton } from '@/components/ui/skeleton';

export function EditorSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      <Skeleton className="h-4 w-32 rounded" />
      <div className="border-border-disabled/50 bg-bg-surface flex w-full flex-col overflow-hidden rounded-xl border-[1.5px]">
        <div className="bg-bg-surface/50 border-border-disabled/50 flex h-10 w-full items-center gap-2 border-b p-2">
          <Skeleton className="h-6 w-14 rounded" />
          <Skeleton className="h-6 w-24 rounded" />
          <Skeleton className="h-6 w-28 rounded" />
        </div>
        <Skeleton className="h-36 w-full rounded-b-xl" />
      </div>
    </div>
  );
}
