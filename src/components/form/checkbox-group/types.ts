import type {
  BaseFormFieldProps,
  FieldControlProps,
  FieldValueProps,
  FormFieldLayout,
  FormFieldOption,
  FormFieldShape,
  FormFieldSize,
  FormFieldValidationProps,
} from '@/components/form/types';

export type CheckboxGroupOption = FormFieldOption;

export interface BaseCheckboxGroupProps extends BaseFormFieldProps, Partial<FieldControlProps> {
  options: CheckboxGroupOption[];
  value: string[];
  onValueChange: (value: string[]) => void;
  onBlur?: () => void;
  layout?: FormFieldLayout;
  size?: FormFieldSize;
  shape?: FormFieldShape;
  disabled?: boolean;
  className?: string;
}

export type CheckboxGroupProps = Omit<
  BaseCheckboxGroupProps,
  'value' | 'onValueChange' | keyof FieldControlProps
> &
  FormFieldValidationProps &
  FieldValueProps<string[]> & { id?: string };
