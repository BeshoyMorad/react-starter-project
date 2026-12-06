import type { ReactNode } from 'react';
import { cn } from '@/utils';

const VARIANTS = {
  default: 'bg-bg-default text-text-caption',
  success: 'bg-bg-success-default/10 text-text-success',
  primary: 'bg-bg-primary-default/10 text-text-primary',
  danger: 'bg-bg-danger-default/10 text-text-danger',
  warning: 'bg-bg-warning-default/10 text-text-warning',
} as const;

export interface StatusBadgeProps {
  variant: keyof typeof VARIANTS;
  /** Classes that replace the variant's colours. */
  color?: string;
  className?: string;
  children?: ReactNode;
}

export function StatusBadge({ variant, color, className, children }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'rounded-full px-2 py-1 text-xs capitalize',
        color || VARIANTS[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
