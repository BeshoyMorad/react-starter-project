import type {
  BaseFormFieldProps,
  FieldControlProps,
  FieldValueProps,
  FormFieldLayout,
  FormFieldOption,
  FormFieldSize,
  FormFieldValidationProps,
} from '@/components/form/types';

export interface BaseRadioGroupProps extends BaseFormFieldProps, Partial<FieldControlProps> {
  options: FormFieldOption[];
  value: string | undefined;
  onValueChange: (value: string) => void;
  onBlur?: () => void;
  layout?: FormFieldLayout;
  size?: FormFieldSize;
  disabled?: boolean;
  className?: string;
  name?: string;
  inputRef?: (element: HTMLElement | null) => void;
}

export type RadioGroupProps = Omit<
  BaseRadioGroupProps,
  'value' | 'onValueChange' | keyof FieldControlProps | 'inputRef'
> &
  FormFieldValidationProps &
  FieldValueProps<string | undefined> & { id?: string };
