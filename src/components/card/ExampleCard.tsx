import type { ReactNode } from 'react';
import { cn } from '@/utils';
import { Codeblock } from '@/components/codeblock';

export interface ExampleCode {
  code: string;
  header?: string;
}

export interface ExampleCardProps {
  title?: string;
  description?: string;
  howToUse?: string;
  usageLabel?: string;
  /** Header of the single `code` block. */
  header?: string;
  code?: string;
  /** Several code blocks side by side. */
  codeArr?: readonly ExampleCode[];
  /** Header of a block in `codeArr` that has none. */
  codeLabel?: string;
  /** A folder tree or other preformatted text, shown beside the preview. */
  structure?: string;
  /** The live example. */
  preview?: ReactNode;
  /** Frame the preview. */
  border?: boolean;
}

const COLUMNS = ['md:grid-cols-1', 'md:grid-cols-2', 'md:grid-cols-3'];

/** One documented example: title, live preview, how to use it and its code. */
export function ExampleCard({
  title,
  description,
  howToUse,
  usageLabel = 'How to use',
  header = 'code',
  code,
  codeArr,
  codeLabel = 'Code',
  structure,
  preview,
  border = true,
}: ExampleCardProps) {
  return (
    <div className="border-border-base/50 rounded-xl border shadow-xs">
      <div className="px-6 pt-6">
        <h3 className="text-text-primary font-semibold">{title}</h3>
        {description && <p className="text-text-secondary mt-1 text-sm">{description}</p>}
      </div>

      {(structure || preview) && (
        <div className="flex flex-col gap-4 px-6 pt-5 lg:flex-row">
          {structure && (
            <div className="min-w-0 flex-1">
              <div className="border-border-base/50 bg-primary-100/2 dark:bg-primary-900/10 hover:border-border-primary h-full overflow-x-auto rounded-lg border transition-all">
                <pre className="min-w-max px-4 py-3 font-mono text-xs leading-5.5">{structure}</pre>
              </div>
            </div>
          )}
          {preview && (
            <div className="flex min-w-0 flex-3">
              <div
                className={cn(
                  'bg-surface-secondary flex h-full min-h-24 w-full items-center justify-center rounded-lg',
                  border && 'border-border-base/50 border p-6'
                )}
              >
                {preview}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="px-6 pt-6">
        {howToUse && (
          <div className="mb-2">
            <h4 className="text-text-primary text-sm font-semibold">{usageLabel}</h4>
            <p className="text-text-secondary mt-1 text-xs leading-5">{howToUse}</p>
          </div>
        )}
        {(code || codeArr?.length) && (
          <div className="flex flex-col gap-5 pb-6">
            {code && <Codeblock code={code} header={header} />}
            {codeArr?.length ? (
              <div
                className={cn('grid grid-cols-1 gap-4', COLUMNS[Math.min(codeArr.length, 3) - 1])}
              >
                {codeArr.map((item, index) => (
                  <Codeblock
                    key={index}
                    className="h-full w-full"
                    code={item.code}
                    header={item.header ?? codeLabel}
                  />
                ))}
              </div>
            ) : null}
          </div>
        )}
        {!code && !codeArr?.length && <div className="pb-6" />}
      </div>
    </div>
  );
}
