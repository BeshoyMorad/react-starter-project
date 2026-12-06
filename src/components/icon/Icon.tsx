import type { ComponentProps } from 'react';
import { cn } from '@/utils';
import { iconVariants, type IconVariants } from './variants';

export interface IconProps extends Omit<ComponentProps<'span'>, 'children'> {
  testId?: string;
  /** The iconify class, e.g. `hugeicons--home-01`. */
  icon: string;
  colored?: IconVariants['colored'];
  size?: IconVariants['size'];
}

export function Icon({ testId, icon, colored, size, className, ...props }: IconProps) {
  return (
    <span
      data-test-id={testId}
      aria-hidden="true"
      className={cn(iconVariants({ colored, size }), icon, className)}
      {...props}
    />
  );
}

export default Icon;
