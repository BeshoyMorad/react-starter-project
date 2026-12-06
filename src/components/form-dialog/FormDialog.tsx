import { useId, type ReactNode } from 'react';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import type { FieldValues, SubmitHandler, UseFormReturn } from 'react-hook-form';
import { useControllableState } from '@/hooks/useControllableState';
import { cn } from '@/utils';
import { Button, type ButtonVariants } from '@/components/ui/button';
import { Dialog, DialogClose } from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';

export interface FormDialogProps<T extends FieldValues> {
  testId: string;
  /** The form from `useForm({ resolver: yupResolver(schema) })`; the fields inside bind to it. */
  form: UseFormReturn<T>;
  /** Runs with the valid values. */
  onSubmit: SubmitHandler<T>;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: ReactNode;
  header?: ReactNode;
  title?: string;
  description?: string;
  cancelLabel?: string;
  submitLabel?: string;
  submitVariant?: ButtonVariants['variant'];
  loading?: boolean;
  /** Enables Submit. Defaults to the form's own `isDirty`. */
  isDirty?: boolean;
  hideCloseIcon?: boolean;
  hideHeader?: boolean;
  dismissable?: boolean;
  closeOnEscape?: boolean;
  contentClass?: string;
  bodyClass?: string;
  /** Replaces the Cancel and Submit buttons. */
  footer?: ReactNode;
  /** Called when the dialog closes without submitting. */
  onCancel?: () => void;
  children?: ReactNode;
}

/** A dialog around a form: the footer's Submit button submits it. */
export function FormDialog<T extends FieldValues>({
  testId,
  form,
  onSubmit,
  open,
  defaultOpen = false,
  onOpenChange,
  trigger,
  header,
  title,
  description,
  cancelLabel = 'Cancel',
  submitLabel = 'Confirm',
  submitVariant = 'default',
  loading = false,
  isDirty,
  hideCloseIcon = false,
  hideHeader = false,
  dismissable = true,
  closeOnEscape = true,
  contentClass,
  bodyClass,
  footer,
  onCancel,
  children,
}: FormDialogProps<T>) {
  const formId = `${useId()}-form`;
  const [animated] = useAutoAnimate<HTMLFormElement>();
  const [isOpen, setOpen] = useControllableState(open, defaultOpen, onOpenChange);
  const canSubmit = isDirty ?? form.formState.isDirty;

  const handleOpenChange = (next: boolean) => {
    setOpen(next);
    if (!next) onCancel?.();
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={handleOpenChange}
      trigger={trigger}
      header={header}
      title={title}
      description={description}
      hideCloseIcon={hideCloseIcon}
      hideHeader={hideHeader}
      contentClass={contentClass}
      bodyClass={cn(
        'flex flex-col items-center justify-center p-6 grow w-full gap-6 relative',
        bodyClass
      )}
      dismissable={dismissable}
      closeOnEscape={closeOnEscape}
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
              type="submit"
              form={formId}
              variant={submitVariant}
              className="min-w-35.5"
              disabled={!canSubmit}
              loading={loading}
            >
              {submitLabel}
            </Button>
          </>
        )
      }
    >
      <Form
        ref={animated}
        id={formId}
        form={form}
        onSubmit={onSubmit}
        data-test-id={`${testId}-form`}
        className="w-full"
      >
        {children}
      </Form>
    </Dialog>
  );
}
