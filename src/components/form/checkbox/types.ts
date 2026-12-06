import type { ReactNode } from 'react';
import type {
  BaseFormFieldProps,
  FieldControlProps,
  FieldValueProps,
  FormFieldShape,
  FormFieldSize,
  FormFieldValidationProps,
} from '@/components/form/types';

export interface BaseCheckboxProps extends BaseFormFieldProps, Partial<FieldControlProps> {
  value: boolean;
  onValueChange: (value: boolean) => void;
  onBlur?: () => void;
  size?: FormFieldSize;
  shape?: FormFieldShape;
  disabled?: boolean;
  readOnly?: boolean;
  /** The text next to the box; `children` replaces it with any content. */
  label?: string;
  children?: ReactNode;
  className?: string;
  name?: string;
  inputRef?: (element: HTMLElement | null) => void;
}

export type CheckboxProps = Omit<
  BaseCheckboxProps,
  'value' | 'onValueChange' | keyof FieldControlProps | 'inputRef'
> &
  FormFieldValidationProps &
  FieldValueProps<boolean> & { id?: string };
