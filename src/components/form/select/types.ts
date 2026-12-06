import type { ComboboxProps } from '@/components/ui/combobox';
import type {
  BaseFormFieldProps,
  FieldValueProps,
  FormFieldValidationProps,
} from '@/components/form/types';

type ComboboxOwnProps<Option> = Omit<
  ComboboxProps<Option>,
  'testId' | 'value' | 'defaultValue' | 'onValueChange' | 'multiple' | 'id' | 'invalid'
>;

export type SelectProps<Option, Value = unknown> = BaseFormFieldProps &
  FormFieldValidationProps &
  ComboboxOwnProps<Option> &
  (
    | ({ multiple?: false } & FieldValueProps<Value | undefined>)
    | ({ multiple: true } & FieldValueProps<Value[]>)
  ) & { id?: string };
