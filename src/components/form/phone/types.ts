import type { CountryCode } from 'libphonenumber-js';
import type {
  BaseFormFieldProps,
  FieldControlProps,
  FieldValueProps,
  FormFieldValidationProps,
} from '@/components/form/types';
import type { PhoneInputLabels } from './labels';

export interface BasePhoneInputProps extends BaseFormFieldProps, Partial<FieldControlProps> {
  /** The full number in E.164 form (`+15551234567`), or `''`. */
  value: string;
  onValueChange: (value: string) => void;
  onBlur?: () => void;
  defaultCountry?: CountryCode;
  placeholder?: string;
  disabled?: boolean;
  showClear?: boolean;
  /** UI text; defaults are English. */
  labels?: Partial<PhoneInputLabels>;
  className?: string;
  inputRef?: (element: HTMLInputElement | null) => void;
}

export type PhoneInputProps = Omit<
  BasePhoneInputProps,
  'value' | 'onValueChange' | keyof FieldControlProps | 'inputRef'
> &
  FormFieldValidationProps &
  FieldValueProps<string> & { id?: string };
