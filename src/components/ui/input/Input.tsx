import type { ComponentProps } from 'react';
import { cn } from '@/utils';
import { inputVariants } from './variants';

export function Input({ className, ...props }: ComponentProps<'input'>) {
  return (
    <input
      data-slot="input"
      className={cn(
        inputVariants(),
        'aria-invalid:focus:ring-danger-300 inline-flex h-10 px-2 py-2 text-sm',
        className
      )}
      {...props}
    />
  );
}
