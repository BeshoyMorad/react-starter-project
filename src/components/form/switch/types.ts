import type { BaseCheckboxProps, CheckboxProps } from '@/components/form/checkbox/types';

export type BaseSwitchProps = Omit<BaseCheckboxProps, 'shape'>;
export type SwitchProps = Omit<CheckboxProps, 'shape'>;
