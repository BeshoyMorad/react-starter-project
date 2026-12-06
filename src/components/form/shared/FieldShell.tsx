import { useId, type ReactNode } from 'react';
import { Label } from '@/components/ui/label';
import { cn } from '@/utils';
import type { FieldControlProps, FormFieldValidationProps } from '@/components/form/types';

export interface FieldShellProps extends Omit<FormFieldValidationProps, 'name'> {
  /** Id of the control; a generated one otherwise. */
  id?: string;
  /** The validation error to show under the control. */
  error?: string;
  /**
   * `header`: the shell renders the label (and `labelAction`) above the control.
   * `none`: the control renders its own label (Switch, Checkbox).
   */
  labelMode?: 'header' | 'none';
  /** Renders the control with the ids and state the shell gives it. */
  children: (control: FieldControlProps) => ReactNode;
}

/** The frame around a control: label, hint and error, wired to the control for screen readers. */
export function FieldShell({
  id,
  label,
  description,
  required = false,
  containerClass,
  labelAction,
  error,
  labelMode = 'header',
  children,
}: FieldShellProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const descriptionId = `${controlId}-description`;
  const messageId = `${controlId}-message`;

  const describedBy = [description && descriptionId, error && messageId].filter(Boolean).join(' ');
  const control: FieldControlProps = {
    id: controlId,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy || undefined,
  };

  return (
    <div data-slot="form-item" className={cn('space-y-2', containerClass)}>
      {labelMode === 'header' && (label || labelAction) && (
        <div className="flex items-center justify-between">
          {label && (
            <Label
              htmlFor={controlId}
              data-slot="form-label"
              data-error={Boolean(error)}
              className="data-[error=true]:text-text-danger text-text-default text-base font-medium capitalize"
            >
              {label}
              {required && <span className="text-danger-500 ms-0.5">*</span>}
            </Label>
          )}
          {labelAction}
        </div>
      )}

      {children(control)}

      {description && (
        <p id={descriptionId} data-slot="form-description" className="text-text-default text-sm">
          {description}
        </p>
      )}

      {error && (
        <p id={messageId} data-slot="form-message" className="text-text-danger text-sm">
          {error}
        </p>
      )}
    </div>
  );
}
