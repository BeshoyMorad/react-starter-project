import type { ReactNode } from 'react';
import { cn } from '@/utils';

export interface PageWrapperProps {
  title?: string;
  subtitle?: string;
  /** Fill the remaining height and let the content scroll inside. */
  fitHeight?: boolean;
  transparent?: boolean;
  /** Shown under the title (buttons, filters). */
  actions?: ReactNode;
  className?: string;
  children?: ReactNode;
}

export function PageWrapper({
  title,
  subtitle,
  fitHeight = false,
  transparent = false,
  actions,
  className,
  children,
}: PageWrapperProps) {
  return (
    <div
      className={cn(
        'rounded-lg',
        fitHeight ? 'flex min-h-0 flex-1 flex-col gap-4 overflow-hidden' : 'space-y-4',
        !transparent && 'bg-bg-surface',
        className
      )}
    >
      {(title || subtitle) && (
        <div className="shrink-0 px-6 pt-6">
          {title && <h1 className="text-text-default text-xl font-medium">{title}</h1>}
          {subtitle && <p className="text-text-caption text-sm">{subtitle}</p>}
        </div>
      )}

      {actions && <div className="shrink-0 px-6">{actions}</div>}

      {children}
    </div>
  );
}
