import { useEffect, useState } from 'react';
import { cn } from '@/utils';
import { copyToClipboard } from '@/utils/clipboard';
import { success } from '@/utils/toast';

export interface CodeblockProps {
  code: string;
  header?: string;
  copyLabel?: string;
  copiedLabel?: string;
  copiedMessage?: string;
  className?: string;
}

/** A code sample with a copy button. */
export function Codeblock({
  code,
  header = 'Code',
  copyLabel = 'Copy',
  copiedLabel = '✓ Copied',
  copiedMessage = 'Copied to clipboard',
  className,
}: CodeblockProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    if (!(await copyToClipboard(code))) return;
    success(copiedMessage);
    setCopied(true);
  };

  return (
    <div
      className={cn(
        'bg-surface-secondary border-primary-500 max-h-[250px] overflow-hidden rounded-xl border',
        className
      )}
    >
      <div className="border-primary-500 flex items-center justify-between border-b px-4 py-2">
        <span className="text-xs font-medium text-zinc-400">{header}</span>
        <button
          type="button"
          className="rounded-md px-2.5 py-0.5 text-xs text-zinc-400 transition hover:bg-zinc-800 hover:text-white"
          onClick={copy}
        >
          {copied ? copiedLabel : copyLabel}
        </button>
      </div>
      <pre className="text-primary-900 dark:text-primary-100 bg-primary-100/20 dark:bg-primary-900 [&::-webkit-scrollbar-thumb]:bg-primary-500/45 h-full max-h-[205px] overflow-auto px-4 py-2 font-mono text-[11px] [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar]:w-1.5">
        <code>{code}</code>
      </pre>
    </div>
  );
}
