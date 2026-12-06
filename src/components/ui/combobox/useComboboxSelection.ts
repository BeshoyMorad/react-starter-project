import { useEffect, useRef, useState } from 'react';

export type OptionValueKey<Option> = keyof Option | ((option: Option) => unknown);

interface SelectionProps<Option> {
  options?: Option[];
  optionLabel: keyof Option & string;
  optionValue?: OptionValueKey<Option>;
  multiple?: boolean;
}

export interface SelectedChip<Option = unknown> {
  value: unknown;
  label: string;
  data: Option | undefined;
}

/**
 * Maps the selected value(s) to labels and options. Keeps the last option seen for each value, so
 * a selection still shows its label after `options` changes (e.g. a new search result page).
 */
export function useComboboxSelection<Option extends Record<string, unknown>>(
  props: SelectionProps<Option>,
  value: unknown,
  onSelected?: (option: Option | undefined) => void
) {
  const getOptionValue = (option: Option): unknown =>
    typeof props.optionValue === 'function'
      ? props.optionValue(option)
      : option[(props.optionValue ?? 'id') as keyof Option];

  const getOptionLabel = (option: Option): string =>
    option[props.optionLabel] == null ? '' : String(option[props.optionLabel]);

  // A plain Map kept across renders: filled while rendering, never read to decide a re-render.
  const [selectedCache] = useState(() => new Map<unknown, Option>());

  const findOption = (val: unknown): Option | undefined => {
    const match = props.options?.find((option) => getOptionValue(option) === val);
    if (match) selectedCache.set(val, match);
    return match ?? selectedCache.get(val);
  };

  const hasValue = props.multiple
    ? Array.isArray(value) && value.length > 0
    : value !== undefined && value !== null && value !== '';

  const selectedOption = props.multiple || !hasValue ? undefined : findOption(value);
  const selectedLabel =
    props.multiple || !hasValue
      ? ''
      : selectedOption
        ? getOptionLabel(selectedOption)
        : String(value);

  const selectedChips: SelectedChip<Option>[] =
    props.multiple && Array.isArray(value)
      ? value.map((val) => {
          const option = findOption(val);
          return { value: val, label: option ? getOptionLabel(option) : String(val), data: option };
        })
      : [];

  // Tell the parent which option is selected, now and whenever it changes.
  const onSelectedRef = useRef(onSelected);
  useEffect(() => {
    onSelectedRef.current = onSelected;
  });
  useEffect(() => {
    onSelectedRef.current?.(selectedOption);
  }, [selectedOption]);

  return { getOptionValue, getOptionLabel, selectedLabel, selectedOption, selectedChips, hasValue };
}
