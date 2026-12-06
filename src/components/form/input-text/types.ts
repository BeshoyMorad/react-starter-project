import type { ComponentProps, ReactNode, Ref } from 'react';
import type {
  BaseFormFieldProps,
  FieldValueProps,
  FormFieldIconProps,
  FormFieldValidationProps,
} from '@/components/form/types';

type NativeInputProps = Omit<
  ComponentProps<'input'>,
  'value' | 'defaultValue' | 'onChange' | 'ref'
>;

export interface BaseInputTextProps
  extends BaseFormFieldProps, FormFieldIconProps, NativeInputProps {
  value: string | number | undefined;
  onValueChange: (value: string) => void;
  /** Content at the start of the input (replaces the start icon). */
  startSlot?: ReactNode;
  /** Content at the end of the input (replaces the end icon). */
  endSlot?: ReactNode;
  inputRef?: Ref<HTMLInputElement>;
}

export type InputTextProps = BaseFormFieldProps &
  FormFieldIconProps &
  FormFieldValidationProps &
  FieldValueProps<string | number | undefined> &
  Omit<NativeInputProps, 'name'> &
  Pick<BaseInputTextProps, 'startSlot' | 'endSlot'>;
