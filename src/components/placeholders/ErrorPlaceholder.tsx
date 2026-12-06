import type { ReactNode } from 'react';
import { TEST_IDS } from '@/constants/testIds';
import { cn } from '@/utils';
import { Icon } from '@/components/icon';
import { Image } from '@/components/image';
import { Button, type ButtonVariants } from '@/components/ui/button';

export interface ErrorPlaceholderProps {
  title?: string;
  description?: string;
  /** Icon class, shown when there is no `image`. */
  icon?: string;
  iconClass?: string;
  /** Illustration URL. Wins over `icon`. */
  image?: string;
  imageAlt?: string;
  imageClass?: string;
  /** Replaces the image or icon. */
  illustration?: ReactNode;
  buttonLabel?: string;
  buttonVariant?: ButtonVariants['variant'];
  buttonSize?: ButtonVariants['size'];
  buttonAction?: () => void;
  /** Replaces the button. */
  action?: ReactNode;
  testId?: string;
  darkMode?: boolean;
  /** A whole error page (404, offline, ...): fills the screen and makes the title the page `h1`. */
  fullPage?: boolean;
  className?: string;
}

export function ErrorPlaceholder({
  title = 'Failed to load data',
  description = 'An error occurred while fetching the data. Please try again.',
  icon = 'hugeicons--alert-02',
  iconClass,
  image,
  imageAlt = '',
  imageClass,
  illustration,
  buttonLabel = 'Retry',
  buttonVariant = 'default',
  buttonSize = 'lg',
  buttonAction,
  action,
  testId = TEST_IDS.table.retry,
  darkMode = false,
  fullPage = false,
  className,
}: ErrorPlaceholderProps) {
  const Title = fullPage ? 'h1' : 'p';

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-6 py-8 text-center',
        fullPage && 'bg-bg-surface min-h-screen p-8',
        className
      )}
    >
      {illustration ??
        (image ? (
          <Image
            src={image}
            alt={imageAlt}
            className={cn('size-36', fullPage && 'size-auto max-h-60', imageClass)}
          />
        ) : icon ? (
          <Icon
            icon={icon}
            className={cn('text-text-placeholder size-32', fullPage && 'size-60', iconClass)}
          />
        ) : null)}

      <div className="space-y-2 text-center">
        <Title
          className={cn(
            'text-text-default text-xl font-bold',
            fullPage && 'text-4xl-line-height font-semibold',
            darkMode && 'text-white'
          )}
        >
          {title}
        </Title>

        <p className={cn('text-text-caption text-sm font-medium', darkMode && 'text-neutral-400')}>
          {description}
        </p>
      </div>

      {action ??
        (buttonLabel && buttonAction ? (
          <Button variant={buttonVariant} size={buttonSize} testId={testId} onClick={buttonAction}>
            {buttonLabel}
          </Button>
        ) : null)}
    </div>
  );
}
