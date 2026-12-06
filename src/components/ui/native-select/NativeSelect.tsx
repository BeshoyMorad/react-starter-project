import type { ComponentProps } from 'react';
import { cn } from '@/utils';
import { Icon } from '@/components/icon';

export function NativeSelect({ className, ...props }: ComponentProps<'select'>) {
  return (
    <div
      className="group/native-select relative w-fit has-[select:disabled]:opacity-50"
      data-slot="native-select-wrapper"
    >
      <select
        data-slot="native-select"
        className={cn(
          'border-border-default placeholder:text-text-placeholder selection:bg-bg-primary-default selection:text-text-base h-9 w-full min-w-0 appearance-none rounded-md border bg-transparent px-3 py-2 pe-9 text-sm shadow-xs transition-[color,box-shadow] outline-none disabled:pointer-events-none disabled:cursor-not-allowed',
          'focus-visible:border-border-ring focus-visible:ring-border-ring/50 focus-visible:ring-3',
          'aria-invalid:ring-danger-300 aria-invalid:border-border-danger',
          className
        )}
        {...props}
      />
      <Icon
        data-slot="native-select-icon"
        icon="hugeicons--arrow-down-01"
        className="text-text-default pointer-events-none absolute end-3.5 top-1/2 size-4 -translate-y-1/2 opacity-50 select-none"
      />
    </div>
  );
}

export function NativeSelectOption({ className, ...props }: ComponentProps<'option'>) {
  return (
    <option
      data-slot="native-select-option"
      className={cn('bg-bg-surface text-text-default', className)}
      {...props}
    />
  );
}

export function NativeSelectOptGroup({ className, ...props }: ComponentProps<'optgroup'>) {
  return (
    <optgroup
      data-slot="native-select-optgroup"
      className={cn('bg-bg-surface text-text-default', className)}
      {...props}
    />
  );
}
