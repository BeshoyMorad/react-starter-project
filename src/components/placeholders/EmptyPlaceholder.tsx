import type { ReactNode } from 'react';
import { cn } from '@/utils';
import { Icon } from '@/components/icon';
import { Image } from '@/components/image';

export interface EmptyPlaceholderProps {
  icon?: string;
  iconClass?: string;
  /** Illustration URL. Wins over `icon`. */
  image?: string;
  imageAlt?: string;
  imageClass?: string;
  title?: string;
  description?: string;
  darkMode?: boolean;
  /** Replaces the image or icon. */
  illustration?: ReactNode;
  /** Replaces the title and description. */
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function EmptyPlaceholder({
  icon = 'hugeicons--search-remove',
  iconClass,
  image,
  imageAlt = '',
  imageClass,
  title = 'No Data Found',
  description = 'There’s nothing to display here.',
  darkMode = false,
  illustration,
  children,
  action,
  className,
}: EmptyPlaceholderProps) {
  return (
    <div className={cn('flex flex-1 flex-col items-center justify-center gap-6 py-8', className)}>
      {illustration ??
        (image ? (
          <Image src={image} alt={imageAlt} className={cn('size-36', imageClass)} />
        ) : icon ? (
          <Icon icon={icon} className={cn('text-text-default size-32', iconClass)} />
        ) : null)}

      {children ?? (
        <div className="space-y-2 text-center">
          <p className={cn('text-text-default text-xl font-bold', darkMode && 'text-white')}>
            {title}
          </p>
          <p
            className={cn('text-text-caption text-sm font-medium', darkMode && 'text-neutral-400')}
          >
            {description}
          </p>
        </div>
      )}

      {action}
    </div>
  );
}
