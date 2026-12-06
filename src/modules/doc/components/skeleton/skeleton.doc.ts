import type { ExamplesPageContent } from '@/modules/doc/shared/ExamplesPage';

export const SKELETON_DOC: ExamplesPageContent = {
  title: 'Skeleton',
  description:
    'A loading placeholder that displays a visual representation of content while data is being loaded.',
  importCode: `import { Skeleton } from '@/components';`,
  importDescription: 'Import the Skeleton component from the shared components entry point.',
  examplesDescription:
    'Use the Skeleton component with custom dimensions to represent different types of loading content.',
  examples: [
    {
      key: 'basic',
      title: 'Basic Skeleton',
      description: 'A simple Skeleton placeholder that can be customized using utility classes.',
      howToUse:
        'Use the className prop to define the width and height of the Skeleton based on the content it represents.',
      code: `<Skeleton className="h-12 w-12" />`,
    },
    {
      key: 'text',
      title: 'Text Skeleton',
      description:
        'Create multiple Skeleton elements to represent lines of text while content is loading.',
      howToUse:
        'Combine multiple Skeleton components with different widths to create a realistic text loading state.',
      code: `<div className="flex w-full max-w-md flex-col gap-3">
  <Skeleton className="h-4 w-full" />
  <Skeleton className="h-4 w-4/5" />
  <Skeleton className="h-4 w-3/5" />
</div>`,
    },
    {
      key: 'card',
      title: 'Card Skeleton',
      description:
        'Combine multiple Skeleton components to create a loading placeholder for a card layout.',
      howToUse:
        'Use Skeleton components with different sizes to represent the image, title, and text areas of a card.',
      code: `<div className="flex w-full flex-col items-center justify-center gap-6 md:flex-row">
  <div className="w-full max-w-md space-y-4">
    <Skeleton className="h-48 w-full" />
    <div className="space-y-3">
      <Skeleton className="h-6 w-3/5" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-4/5" />
    </div>
  </div>
</div>`,
    },
  ],
};
