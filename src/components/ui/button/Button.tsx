import type { ComponentProps } from 'react';
import { Slot } from 'radix-ui';
import { cn } from '@/utils';
import { Icon, type IconVariants } from '@/components/icon';
import { buttonVariants, type ButtonVariants } from './variants';

export interface ButtonProps extends ComponentProps<'button'> {
  testId: string;
  variant?: ButtonVariants['variant'];
  size?: ButtonVariants['size'];
  /** The shape: fill, outline, ghost or link. `variant` is the colour. */
  kind?: ButtonVariants['kind'];
  loading?: boolean;
  /** Render the child element (a link, say) with the button's look instead of a `<button>`. */
  asChild?: boolean;

  icon?: string;
  iconSize?: IconVariants['size'];
  iconPosition?: ButtonVariants['iconPosition'];
  iconClass?: string;
  isIconColored?: IconVariants['colored'];
}

export function Button({
  testId,
  variant = 'default',
  size = 'default',
  kind = 'fill',
  disabled = false,
  loading = false,
  asChild = false,
  icon,
  iconSize,
  iconPosition = 'left',
  iconClass,
  isIconColored,
  className,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  const testIdPrefix = testId || 'button';
  const classes = cn(buttonVariants({ variant, kind, size, iconPosition }), className);
  const shared = {
    'data-slot': 'button',
    'data-test-id': testId || undefined,
    'data-variant': variant ?? undefined,
    'data-kind': kind ?? undefined,
    'data-size': size ?? undefined,
    'aria-busy': loading ? ('true' as const) : undefined,
    className: classes,
  };

  // A child element brings its own content, so the icon is the caller's to add.
  if (asChild) {
    return (
      <Slot.Root {...shared} {...rest}>
        {children}
      </Slot.Root>
    );
  }

  return (
    <button {...shared} type={type} disabled={Boolean(disabled || loading)} {...rest}>
      {loading ? (
        <Icon
          testId={`${testIdPrefix}-loading-icon`}
          icon="hugeicons--loading-03"
          className="animate-spin"
        />
      ) : icon ? (
        <Icon
          testId={`${testIdPrefix}-icon`}
          icon={icon}
          size={iconSize}
          colored={isIconColored}
          className={iconClass}
        />
      ) : null}

      {children}
    </button>
  );
}
