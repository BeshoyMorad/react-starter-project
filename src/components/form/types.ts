import type { ReactNode } from 'react';

// ── Shared Base Types ────────────────────────────────────────────────────────

export interface BaseFormFieldProps {
  testId: string;
}

export interface FormFieldValidationProps {
  /** Binds the field to the surrounding `<Form>` (react-hook-form) by this path. */
  name?: string;
  label?: string;
  description?: string;
  /** Adds an asterisk to the label. The schema validates; this only shows it. */
  required?: boolean;
  containerClass?: string;
  /** Rendered at the end of the label row (a "Forgot password?" link, say). */
  labelAction?: ReactNode;
}

/**
 * How a field's value is passed in, without a form or next to one:
 * `value` + `onValueChange` (controlled), or `defaultValue` (the field keeps its own).
 */
export interface FieldValueProps<T> {
  value?: T;
  defaultValue?: T;
  onValueChange?: (value: T) => void;
}

export type FormFieldProps = BaseFormFieldProps & FormFieldValidationProps;

export type FormFieldSize = 'small' | 'default' | 'large';
export type FormFieldShape = 'circle' | 'square';
export type FormFieldLayout = 'vertical' | 'horizontal';
export type FormFieldIconPosition = 'left' | 'right';

export interface FormFieldIconProps {
  icon?: string;
  iconPosition?: FormFieldIconPosition;
  loading?: boolean;
}

export interface FormFieldOption {
  value: string;
  label: string;
  disabled?: boolean;
}

/** What the shell gives the control: its id, and the invalid / described-by state. */
export interface FieldControlProps {
  id: string;
  'aria-invalid'?: true;
  'aria-describedby'?: string;
}
