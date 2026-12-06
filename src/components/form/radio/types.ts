import type { RadioGroupProps } from '@/components/form/radio-group/types';

/**
 * One radio button: checked when the field value equals `optionValue`. Several `Field.Radio`
 * with the same `name` form a group. (`value` is the field's value, as on every field.)
 */
export type RadioProps = Omit<RadioGroupProps, 'options' | 'layout' | 'labelAction'> & {
  /** The value this radio stands for. */
  optionValue: string;
};
