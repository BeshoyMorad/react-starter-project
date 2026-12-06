import { Skeleton } from '@/components';
import { ExamplesPage } from '@/modules/doc/shared/ExamplesPage';
import { SKELETON_DOC } from './skeleton.doc';

const CardPlaceholder = () => (
  <div className="w-full max-w-md space-y-4">
    <Skeleton className="h-48 w-full" />
    <div className="space-y-3">
      <Skeleton className="h-6 w-3/5" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-4/5" />
    </div>
  </div>
);

export default function SkeletonDoc() {
  return (
    <ExamplesPage
      content={SKELETON_DOC}
      previews={{
        basic: <Skeleton className="h-12 w-12" />,
        text: (
          <div className="flex w-full max-w-md flex-col gap-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-4 w-3/5" />
          </div>
        ),
        card: (
          <div className="flex w-full flex-col items-center justify-center gap-6 md:flex-row">
            <CardPlaceholder />
            <CardPlaceholder />
          </div>
        ),
      }}
    />
  );
}
