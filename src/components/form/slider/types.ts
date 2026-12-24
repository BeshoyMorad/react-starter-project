import type {
  BaseFormFieldProps,
  FieldControlProps,
  FieldValueProps,
  FormFieldSize,
  FormFieldValidationProps,
} from '@/components/form/types';
import type { SliderLabels } from './labels';

export type { SliderLabels };

export interface BaseSliderProps extends BaseFormFieldProps, Partial<FieldControlProps> {
  /** A number, or `[from, to]` for a range. The shape of the value decides the number of thumbs. */
  value?: number | number[];
  onValueChange: (value: number | number[]) => void;
  /** The user let go of the thumb: one request per drag instead of one per step. */
  onValueCommit?: (value: number | number[]) => void;
  onBlur?: () => void;
  /** Two thumbs even when the value is not set yet. */
  range?: boolean;
  min?: number;
  max?: number;
  step?: number;
  /** Closest two thumbs of a range may get, in steps. */
  minStepsBetweenThumbs?: number;
  orientation?: 'horizontal' | 'vertical';
  /** Fills the track from the end instead of the start. */
  inverted?: boolean;
  dir?: 'ltr' | 'rtl';
  size?: FormFieldSize;
  disabled?: boolean;
  /** Shows the value and does not let it change; unlike `disabled` it is not dimmed. */
  readOnly?: boolean;
  /** Ticks. `true` marks every step (up to 20); a list of numbers or `{ value, label }`. */
  marks?: boolean | (number | { value: number; label?: string })[];
  /** Shows the current value above the slider. */
  showValue?: boolean;
  /** Text for a value, used by the value label and by screen readers. */
  formatValue?: (value: number) => string;
  labels?: SliderLabels;
  className?: string;
  name?: string;
  inputRef?: (element: HTMLElement | null) => void;
}

export type SliderProps = Omit<
  BaseSliderProps,
  'value' | 'onValueChange' | keyof FieldControlProps | 'inputRef'
> &
  FormFieldValidationProps &
  FieldValueProps<number | number[]> & {
    id?: string;
    onValueCommit?: BaseSliderProps['onValueCommit'];
  };
