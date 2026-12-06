import type { ComponentProps, ReactNode } from 'react';
import { Checkbox as CheckboxPrimitive } from 'radix-ui';
import { cva } from 'class-variance-authority';
import { cn } from '@/utils';
import { Icon } from '@/components/icon';

const trackVariants = cva(
  [
    'peer shrink-0 border shadow-xs transition-shadow outline-none',
    'focus-visible:bg-bg-pressed',
    'data-[state=checked]:bg-bg-primary-default data-[state=checked]:border-bg-primary-default',
    'aria-invalid:border-border-danger aria-invalid:bg-bg-danger-default-invert',
    'disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-bg-disabled disabled:border-border-disabled',
  ],
  {
    variants: {
      size: {
        small: 'size-3.5',
        default: 'size-4',
        large: 'size-5',
      },
      shape: {
        square: 'rounded-sm',
        circle: 'rounded-full',
      },
    },
    defaultVariants: {
      size: 'default',
      shape: 'square',
    },
  }
);

const ICON_SIZE = { small: 'xs', default: 'sm', large: 'md' } as const;

export interface CheckboxProps extends ComponentProps<typeof CheckboxPrimitive.Root> {
  size?: 'small' | 'default' | 'large';
  shape?: 'circle' | 'square';
  /** Replaces the tick. */
  indicator?: ReactNode;
}

export function Checkbox({
  className,
  size = 'default',
  shape = 'square',
  indicator,
  ...props
}: CheckboxProps) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(trackVariants({ size, shape }), className)}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current transition-none"
      >
        {indicator ?? (
          <Icon
            testId="checked-icon"
            icon="hugeicons--tick-02"
            size={ICON_SIZE[size]}
            className="text-text-base"
          />
        )}
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}
