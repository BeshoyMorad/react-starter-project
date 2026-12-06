import type { ReactNode } from 'react';
import type { QueryKey } from '@tanstack/react-query';
import type { ComboboxProps } from '@/components/ui/combobox';
import type {
  BaseFormFieldProps,
  FieldValueProps,
  FormFieldValidationProps,
} from '@/components/form/types';

/** `Omit` that keeps each member of a union (single or multiple) apart. */
type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

/** Where the options come from: a paginated endpoint read with `useDataInfiniteScroll`. */
export interface InfiniteScrollSourceProps<Option, Value> {
  endpoint: string;
  queryKey: QueryKey;
  paginationType?: 'offset' | 'cursor';
  limit?: number;
  initialFilters?: Record<string, unknown>;
  /** Extra params sent with every request. */
  query?: Record<string, unknown>;
  /** The key shown for each option. Defaults to `name`. */
  optionLabel?: keyof Option & string;
  /** Options shown before (and next to) the fetched ones: the current selection, say. */
  initialOptions?: Option[] | Option;
  /** Option values left out of the list. */
  excludeValues?: Value[];
  /** Replaces each option's content. */
  renderOption?: (option: Option) => ReactNode;
}

export type BaseInfiniteScrollSelectProps<Option, Value = unknown> = DistributiveOmit<
  ComboboxProps<Option, Value>,
  | 'options'
  | 'optionLabel'
  | 'loading'
  | 'ignoreFilter'
  | 'renderOptions'
  | 'search'
  | 'onSearchChange'
> &
  InfiniteScrollSourceProps<Option, Value>;

type OwnProps<Option> = Omit<
  BaseInfiniteScrollSelectProps<Option>,
  'testId' | 'value' | 'defaultValue' | 'onValueChange' | 'multiple' | 'id' | 'invalid'
>;

export type InfiniteScrollSelectProps<Option, Value = unknown> = BaseFormFieldProps &
  FormFieldValidationProps &
  OwnProps<Option> &
  (
    | ({ multiple?: false } & FieldValueProps<Value | undefined>)
    | ({ multiple: true } & FieldValueProps<Value[]>)
  ) & { id?: string };
