import type {
  BaseFormFieldProps,
  FieldControlProps,
  FieldValueProps,
  FormFieldValidationProps,
} from '@/components/form/types';

/** A date, or a `YYYY-MM-DD` / ISO string from the backend. */
export type DateInput = Date | string | null | undefined;

export interface BaseDatePickerProps extends BaseFormFieldProps, Partial<FieldControlProps> {
  value: DateInput;
  onValueChange: (value: Date | null) => void;
  onBlur?: () => void;
  /** dayjs format of the shown date. */
  dateFormat?: string;
  minDate?: Date;
  maxDate?: Date;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
  inputRef?: (element: HTMLButtonElement | null) => void;
}

export type DatePickerProps = Omit<
  BaseDatePickerProps,
  'value' | 'onValueChange' | keyof FieldControlProps | 'inputRef'
> &
  FormFieldValidationProps &
  FieldValueProps<DateInput> & { id?: string };
