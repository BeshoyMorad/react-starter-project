import type { ComponentProps, ReactNode } from 'react';
import type { Dialog as DialogPrimitive } from 'radix-ui';
import { cn } from '@/utils';
import { Icon } from '@/components/icon';
import { Button } from '@/components/ui/button';
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from './DialogParts';

export interface DialogProps extends ComponentProps<typeof DialogPrimitive.Root> {
  title?: string;
  description?: string;
  /** The element that opens the dialog (rendered as the trigger itself). */
  trigger?: ReactNode;
  /** Replaces the title and description in the header. */
  header?: ReactNode;
  footer?: ReactNode;
  hideCloseIcon?: boolean;
  hideHeader?: boolean;
  contentClass?: string;
  bodyClass?: string;
  dismissable?: boolean;
  closeOnEscape?: boolean;
  closeLabel?: string;
}

/** A ready dialog: header with title and close button, body, optional footer. */
export function Dialog({
  title,
  description,
  trigger,
  header,
  footer,
  hideCloseIcon = false,
  hideHeader = false,
  contentClass,
  bodyClass,
  dismissable = true,
  closeOnEscape = true,
  closeLabel = 'Close',
  children,
  ...rootProps
}: DialogProps) {
  return (
    <DialogRoot data-slot="dialog" {...rootProps}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}

      <DialogContent
        className={contentClass}
        dismissable={dismissable}
        closeOnEscape={closeOnEscape}
        // Without a description the content must say so, or Radix warns.
        {...(description ? {} : { 'aria-describedby': undefined })}
      >
        {hideHeader ? (
          // A dialog always needs a name for screen readers, even with no visible header.
          title && <DialogTitle className="sr-only">{title}</DialogTitle>
        ) : (
          <DialogHeader>
            {header ?? (
              <div className="flex flex-col gap-1">
                {title && <DialogTitle>{title}</DialogTitle>}
                {description && <DialogDescription>{description}</DialogDescription>}
              </div>
            )}

            {!hideCloseIcon && (
              <DialogClose asChild>
                <Button
                  testId="dialog-close-button"
                  variant="ghost"
                  size="icon"
                  aria-label={closeLabel}
                >
                  <Icon icon="hugeicons--cancel-01" />
                </Button>
              </DialogClose>
            )}
          </DialogHeader>
        )}

        <div className={cn('p-6', bodyClass)}>{children}</div>

        {footer && <DialogFooter>{footer}</DialogFooter>}
      </DialogContent>
    </DialogRoot>
  );
}
