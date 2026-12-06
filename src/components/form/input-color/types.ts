import type { ReactNode } from 'react';
import type {
  BaseFormFieldProps,
  FieldControlProps,
  FieldValueProps,
  FormFieldValidationProps,
} from '@/components/form/types';
import type { InputColorLabels } from './labels';

export type InputColorVariant = 'default' | 'wheel' | 'swatch';
export type InputColorShape = 'square' | 'circle';

/** What `renderTrigger` gets to draw its own trigger for the palette. */
export interface ColorTriggerState {
  color: string;
  isValid: boolean;
  isInvalid: boolean;
  errorMessage: string;
  isOpen: boolean;
  openPopover: () => void;
  closePopover: () => void;
  openNativePicker: () => void;
  openEyeDropper: () => Promise<void>;
  disabled: boolean;
}

export interface BaseInputColorProps extends BaseFormFieldProps, Partial<FieldControlProps> {
  value: string | undefined;
  onValueChange: (value: string) => void;
  onBlur?: () => void;
  /** Reports whether the color is valid after each change. */
  onValidate?: (isValid: boolean) => void;
  defaultValue?: string;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  presets?: string[];
  showPresets?: boolean;
  showCustomPicker?: boolean;
  showEyeDropper?: boolean;
  showCopy?: boolean;
  variant?: InputColorVariant;
  shape?: InputColorShape;
  showInput?: boolean;
  required?: boolean;
  validate?: boolean | ((val: string) => boolean | string);
  errorMessage?: string;
  wrapperClass?: string;
  inputClass?: string;
  triggerClass?: string;
  wheelClass?: string;
  /** UI text; defaults are English. */
  labels?: Partial<InputColorLabels>;
  /** Replaces the whole field with your own trigger for the palette. */
  renderTrigger?: (state: ColorTriggerState) => ReactNode;
  /** Default variant: replaces the swatch button inside the input. */
  renderSwatch?: (
    state: Pick<ColorTriggerState, 'color' | 'isValid' | 'isInvalid' | 'isOpen' | 'openPopover'>
  ) => ReactNode;
  /** Default variant: replaces the copy / eye-dropper buttons. */
  renderActions?: (state: {
    color: string;
    isCopied: boolean;
    copyColor: () => Promise<void>;
    openEyeDropper: () => Promise<void>;
    hasEyeDropper: boolean;
  }) => ReactNode;
  /** Default variant: replaces the error line. */
  renderError?: (state: { error: string; isInvalid: boolean }) => ReactNode;
}

export type InputColorProps = Omit<
  BaseInputColorProps,
  'value' | 'onValueChange' | 'defaultValue' | keyof FieldControlProps
> &
  FormFieldValidationProps &
  FieldValueProps<string | undefined> & { id?: string };
