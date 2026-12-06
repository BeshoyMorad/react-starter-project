import type { ComponentProps } from 'react';
import { cn } from '@/utils';
import { inputVariants } from '@/components/ui/input';

export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        inputVariants(),
        'disabled:bg-bg-disabled min-h-24 w-full appearance-none px-3 py-3.5 text-sm font-medium',
        className
      )}
      {...props}
    />
  );
}
