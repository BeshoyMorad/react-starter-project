import type { ReactNode } from 'react';
import { ExampleCard } from '@/components/card';
import { DocHeader } from './DocHeader';
import type { DocCode } from './types';

export interface ExampleDoc {
  /** Matches the key of its live preview. */
  key: string;
  title: string;
  description?: string;
  howToUse?: string;
  header?: string;
  code?: string;
  codeArr?: readonly DocCode[];
}

export interface ExamplesPageContent {
  title: string;
  description: string;
  importCode?: string;
  importDescription?: string;
  examplesTitle?: string;
  examplesDescription?: string;
  examples: readonly ExampleDoc[];
}

interface ExamplesPageProps {
  content: ExamplesPageContent;
  /** The live example of each `examples` entry, by key. */
  previews?: Record<string, ReactNode>;
  /** Extra sections after the examples (props tables, notes). */
  children?: ReactNode;
}

/** A component or field page: header, how to import it, then live examples with their code. */
export function ExamplesPage({ content, previews = {}, children }: ExamplesPageProps) {
  return (
    <div className="mx-auto w-full space-y-8 px-4 sm:px-6 lg:px-8">
      <DocHeader title={content.title} description={content.description} />

      {content.importCode && (
        <ExampleCard
          title="Import"
          description={content.importDescription ?? 'Import it from the shared entry point.'}
          code={content.importCode}
          header="Import"
        />
      )}

      <section className="space-y-4">
        <div>
          <h2 className="text-text-primary text-xl font-semibold">
            {content.examplesTitle ?? 'Examples'}
          </h2>
          {content.examplesDescription && (
            <p className="text-text-secondary mt-1 text-sm">{content.examplesDescription}</p>
          )}
        </div>

        <div className="space-y-5">
          {content.examples.map((example) => (
            <ExampleCard
              key={example.key}
              title={example.title}
              description={example.description}
              howToUse={example.howToUse}
              header={example.header ?? 'TSX'}
              code={example.code}
              codeArr={example.codeArr}
              preview={previews[example.key]}
            />
          ))}
        </div>
      </section>

      {children}
    </div>
  );
}
