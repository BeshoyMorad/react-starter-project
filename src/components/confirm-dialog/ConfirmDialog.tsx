import type { ReactNode } from 'react';
import { useControllableState } from '@/hooks/useControllableState';
import { cn } from '@/utils';
import { Icon } from '@/components/icon';
import { Button, type ButtonVariants } from '@/components/ui/button';
import { Dialog, DialogClose } from '@/components/ui/dialog';

export interface ConfirmDialogProps {
  testId: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The element that opens the dialog. */
  trigger?: ReactNode;
  header?: ReactNode;
  icon?: string;
  title?: string;
  description?: string;
  cancelLabel?: string;
  confirmLabel?: string;
  confirmVariant?: ButtonVariants['variant'];
  loading?: boolean;
  /** Close as soon as Confirm is clicked. Turn off to close it yourself when the work is done. */
  autoClose?: boolean;
  hideCloseIcon?: boolean;
  hideHeader?: boolean;
  contentClass?: string;
  bodyClass?: string;
  iconClass?: string;
  /** Replaces the icon, title and description. */
  children?: ReactNode;
  /** Replaces the Cancel and Confirm buttons. */
  footer?: ReactNode;
  onConfirm?: () => void;
  /** Called once when the dialog closes without confirming (Cancel, Escape, outside click). */
  onCancel?: () => void;
}

export function ConfirmDialog({
  testId,
  open,
  defaultOpen = false,
  onOpenChange,
  trigger,
  header,
  icon,
  title,
  description,
  cancelLabel = 'Cancel',
  confirmLabel = 'Confirm',
  confirmVariant = 'default',
  loading = false,
  autoClose = true,
  hideCloseIcon = false,
  hideHeader = true,
  contentClass,
  bodyClass,
  iconClass = 'text-text-primary',
  children,
  footer,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const [isOpen, setOpen] = useControllableState(open, defaultOpen, onOpenChange);

  // Radix reports every close the user makes (Cancel, Escape, outside click) here, once.
  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) onCancel?.();
  };

  const confirm = () => {
    if (autoClose) setOpen(false);
    onConfirm?.();
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={handleOpenChange}
      trigger={trigger}
      header={header}
      title={title}
      hideCloseIcon={hideCloseIcon}
      hideHeader={hideHeader}
      contentClass={contentClass}
      bodyClass={cn(
        'flex flex-col items-center justify-center px-6 py-16 grow w-full gap-6 relative',
        bodyClass
      )}
      footer={
        footer ?? (
          <>
            <DialogClose asChild>
              <Button testId={`${testId}-cancel-button`} variant="ghost" className="min-w-35.5">
                {cancelLabel}
              </Button>
            </DialogClose>

            <Button
              testId={`${testId}-confirm-button`}
              variant={confirmVariant}
              className="min-w-35.5"
              loading={loading}
              onClick={confirm}
            >
              {confirmLabel}
            </Button>
          </>
        )
      }
    >
      {children ?? (
        <div className="flex flex-col items-center gap-2 text-center">
          {icon && (
            <div className="flex items-center justify-center rounded-full p-5">
              <Icon testId={`${testId}-icon`} icon={icon} className={cn('h-8 w-8', iconClass)} />
            </div>
          )}

          {title && <p className="text-text-default m-0 text-xl font-semibold">{title}</p>}

          {description && (
            <p className="text-text-disabled m-0 text-sm font-medium whitespace-pre-line">
              {description}
            </p>
          )}
        </div>
      )}
    </Dialog>
  );
}
