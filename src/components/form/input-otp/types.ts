import type {
  BaseFormFieldProps,
  FieldControlProps,
  FieldValueProps,
  FormFieldValidationProps,
} from '@/components/form/types';

export interface BaseInputOtpProps extends BaseFormFieldProps, Partial<FieldControlProps> {
  value: string;
  onValueChange: (value: string) => void;
  onBlur?: () => void;
  length?: number;
  /** Digits only: the keyboard shows numbers and anything else is dropped. */
  integerOnly?: boolean;
  disabled?: boolean;
  name?: string;
  inputRef?: (element: HTMLInputElement | null) => void;
}

export type InputOtpProps = Omit<
  BaseInputOtpProps,
  'value' | 'onValueChange' | keyof FieldControlProps | 'inputRef'
> &
  FormFieldValidationProps &
  FieldValueProps<string> & { id?: string };
