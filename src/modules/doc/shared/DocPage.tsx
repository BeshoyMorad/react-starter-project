import { ExampleCard } from '@/components/card';
import { DocHeader } from './DocHeader';
import { ItemGrid } from './ItemGrid';
import type { DocPageContent } from './types';

/** A guide page built from content: a header, then one card per section. */
export function DocPage({ content }: { content: DocPageContent }) {
  return (
    <div className="mx-auto w-full space-y-8 px-4 sm:px-6 lg:px-8">
      <DocHeader title={content.title} description={content.description} />
      {content.sections.map((section) => (
        <ExampleCard
          key={section.title}
          title={section.title}
          description={section.description}
          howToUse={section.howToUse}
          header={section.header}
          code={section.code}
          codeArr={section.codeArr}
          structure={section.structure}
          border={false}
          preview={section.items?.length ? <ItemGrid items={section.items} /> : undefined}
        />
      ))}
    </div>
  );
}
