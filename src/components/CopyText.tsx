import { useEffect, useState } from 'react';
import { cn } from '@/utils';
import { copyToClipboard } from '@/utils/clipboard';
import { Icon } from '@/components/icon';

export interface CopyTextProps {
  /** The text that will be copied to clipboard and displayed. */
  text: string;
  className?: string;
}

const COPIED_FOR_MS = 1500;

export function CopyText({ text, className }: CopyTextProps) {
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (!isCopied) return;
    const timer = setTimeout(() => setIsCopied(false), COPIED_FOR_MS);
    return () => clearTimeout(timer);
  }, [isCopied]);

  const copy = async () => {
    // The tick shows only when the copy really worked.
    if (await copyToClipboard(text)) setIsCopied(true);
  };

  return (
    <button
      type="button"
      className={cn(
        'text-text-default hover:text-text-primary group flex items-center gap-1.5 text-sm transition-colors',
        className
      )}
      onClick={copy}
    >
      <span>{text}</span>
      <Icon
        icon={isCopied ? 'hugeicons--tick-01' : 'hugeicons--copy-01'}
        className={
          isCopied
            ? 'text-text-success text-xs'
            : 'text-text-caption group-hover:text-text-primary text-xs transition-colors'
        }
      />
    </button>
  );
}
