import { useId, useState } from 'react';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { Switch } from '@/components/ui/switch';
import type { ButtonVariants } from '@/components/ui/button';
import type { FormFieldSize } from '@/components/form/types';
import { useControllableState } from '@/hooks/useControllableState';
import { cn } from '@/utils';

/** The dialog shown before the switch changes. Every text has an English default. */
export interface ConfirmSwitchDialog {
  icon?: string;
  title?: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmVariant?: ButtonVariants['variant'];
}

export interface ConfirmSwitchProps {
  testId: string;
  value?: boolean;
  defaultValue?: boolean;
  onValueChange?: (value: boolean) => void;
  /** The text next to the switch. */
  label?: string;
  size?: FormFieldSize;
  disabled?: boolean;
  className?: string;
  /** Dialog for turning the switch on. */
  confirmOn?: ConfirmSwitchDialog;
  /** Dialog for turning the switch off. */
  confirmOff?: ConfirmSwitchDialog;
  /**
   * Runs when the user confirms, with the value the switch is going to. The dialog shows its
   * loading state until the promise settles. The switch changes only when it resolves; when it
   * rejects, the switch keeps its value.
   */
  confirmAction?: (next: boolean) => unknown;
  /** The user confirmed and (when there is a `confirmAction`) it succeeded; the switch has changed. */
  onConfirm?: (next: boolean) => void;
  /** The user closed the dialog without confirming. */
  onCancel?: () => void;
  /** The `confirmAction` failed; the switch kept its value. */
  onError?: (error: unknown) => void;
}

/** A switch that asks first. It changes only after the dialog is confirmed (and the action succeeds). */
export function ConfirmSwitch({
  testId,
  value,
  defaultValue = false,
  onValueChange,
  label,
  size = 'default',
  disabled = false,
  className,
  confirmOn,
  confirmOff,
  confirmAction,
  onConfirm,
  onCancel,
  onError,
}: ConfirmSwitchProps) {
  const id = useId();
  const [checked, setChecked] = useControllableState(value, defaultValue, onValueChange);
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);

  const next = !checked;
  const dialog = {
    title: next ? 'Turn this on?' : 'Turn this off?',
    description: 'Please confirm this change.',
    ...(next ? confirmOn : confirmOff),
  };

  // The switch never changes by itself: a click asks, and only a confirmed action changes it.
  const ask = () => {
    if (!disabled && !isPending) setIsOpen(true);
  };

  const confirm = async () => {
    const target = next;
    setIsPending(true);
    try {
      await confirmAction?.(target);
      setChecked(target);
      onConfirm?.(target);
    } catch (error) {
      onError?.(error);
    } finally {
      setIsPending(false);
      setIsOpen(false);
    }
  };

  return (
    <div
      className={cn(
        'flex items-center',
        size === 'small' ? 'gap-2' : size === 'large' ? 'gap-3' : 'gap-2.5',
        className
      )}
    >
      <Switch
        id={id}
        checked={checked}
        disabled={disabled}
        size={size}
        data-test-id={testId}
        onCheckedChange={ask}
      />
      {label && (
        <label
          htmlFor={id}
          className={cn('text-text-default cursor-pointer select-none', {
            'text-xs': size === 'small',
            'text-sm': size === 'default',
            'text-base': size === 'large',
            'text-text-disabled cursor-default': disabled,
          })}
        >
          {label}
        </label>
      )}

      <ConfirmDialog
        testId={`${testId}-dialog`}
        open={isOpen}
        onOpenChange={setIsOpen}
        icon={dialog.icon}
        title={dialog.title}
        description={dialog.description}
        confirmLabel={dialog.confirmLabel}
        cancelLabel={dialog.cancelLabel}
        confirmVariant={dialog.confirmVariant}
        loading={isPending}
        autoClose={false}
        onConfirm={confirm}
        onCancel={onCancel}
      />
    </div>
  );
}
