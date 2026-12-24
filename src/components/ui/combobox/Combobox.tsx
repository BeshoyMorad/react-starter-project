import type { KeyboardEvent, ReactNode } from 'react';
import { Popover as PopoverPrimitive } from 'radix-ui';
import { useControllableState } from '@/hooks/useControllableState';
import { cn } from '@/utils';
import { ComboboxContext } from './context';
import { ComboboxOptions } from './ComboboxItem';
import { ComboboxList } from './ComboboxList';
import { ComboboxActions, ComboboxValue } from './ComboboxValue';
import { iconSizesMap, rootBaseClass, sizeClasses } from './comboboxStyles';
import {
  useComboboxSelection,
  type OptionValueKey,
  type SelectedChip,
} from './useComboboxSelection';

export interface ComboboxOptionsContext<Option> {
  getOptionValue: (option: Option) => unknown;
  getOptionLabel: (option: Option) => string;
  isLocked: boolean;
}

interface ComboboxBaseProps<Option> {
  testId: string;
  options: Option[];
  optionLabel: keyof Option & string;
  /** The key (or a function) that gives each option's value. Defaults to `id`. */
  optionValue?: OptionValueKey<Option>;
  placeholder?: string;
  searchPlaceholder?: string;
  size?: 'small' | 'default' | 'large';
  disabled?: boolean;
  readOnly?: boolean;
  showClear?: boolean;
  searchable?: boolean;
  /** Show every option whatever the search (the parent filters, e.g. on the server). */
  ignoreFilter?: boolean;
  search?: string;
  onSearchChange?: (search: string) => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  emptyMessage?: string;
  clearLabel?: string;
  /** `{label}` is the selected item's label. */
  removeLabel?: string;
  maxSelectedLabels?: number;
  selectedItemsLabel?: string;
  loading?: boolean;
  invalid?: boolean;
  id?: string;
  /** Called with the selected option (the list of options when `multiple`), now and whenever it changes. */
  onSelected?: (option: Option | Option[] | undefined) => void;
  /** Replaces the selected value's text (single mode). */
  renderValue?: (state: { value: unknown; label: string; selectedOption?: Option }) => ReactNode;
  /** Replaces each chip (multiple mode). */
  renderChip?: (state: { chip: SelectedChip<Option>; remove: () => void }) => ReactNode;
  /**
   * Replaces the option list; render `ComboboxItem`s. Wrapping them (in a scroll container, say)
   * is fine only with `ignoreFilter`: cmdk sorts matches by moving the items it finds in the list.
   */
  renderOptions?: (context: ComboboxOptionsContext<Option>) => ReactNode;
  dropdownIcon?: ReactNode;
}

interface SingleProps<Value> {
  multiple?: false;
  value?: Value | null;
  defaultValue?: Value | null;
  onValueChange?: (value: Value | undefined) => void;
}

interface MultipleProps<Value> {
  multiple: true;
  value?: Value[];
  defaultValue?: Value[];
  onValueChange?: (value: Value[]) => void;
}

export type ComboboxProps<Option, Value = unknown> = ComboboxBaseProps<Option> &
  (SingleProps<Value> | MultipleProps<Value>);

export function Combobox<Option extends Record<string, unknown>, Value = unknown>(
  props: ComboboxProps<Option, Value>
) {
  const {
    testId,
    options,
    size = 'default',
    placeholder = 'Select..',
    searchPlaceholder = 'Search..',
    disabled = false,
    readOnly = false,
    showClear = true,
    searchable = false,
    ignoreFilter = false,
    className,
    emptyMessage = 'No results found',
    clearLabel = 'Clear selection',
    removeLabel = 'Remove {label}',
    maxSelectedLabels = 4,
    selectedItemsLabel = '{0} items selected',
    loading = false,
    invalid,
    id,
  } = props;
  const multiple = props.multiple === true;

  const [value, setValue] = useControllableState<unknown>(
    // `null` is a controlled "nothing selected"; only `undefined` leaves the value to the combobox.
    props.value,
    props.defaultValue ?? (multiple ? [] : undefined),
    props.onValueChange as ((value: unknown) => void) | undefined
  );
  const [search, setSearch] = useControllableState(props.search, '', props.onSearchChange);
  const [open, setOpenState] = useControllableState(props.open, false, props.onOpenChange);

  const { getOptionValue, getOptionLabel, selectedLabel, selectedOption, selectedChips, hasValue } =
    useComboboxSelection<Option>(props, value, props.onSelected);

  const isLocked = disabled || readOnly;
  const setOpen = (next: boolean) => {
    if (next && isLocked) return;
    setOpenState(next);
    if (!next) setSearch('');
  };

  const selectedValues = multiple && Array.isArray(value) ? value : [];
  const isSelected = (val: unknown) => (multiple ? selectedValues.includes(val) : value === val);
  const select = (val: unknown) => {
    if (multiple) {
      setValue(
        isSelected(val) ? selectedValues.filter((v) => v !== val) : [...selectedValues, val]
      );
    } else {
      setValue(val);
      setOpen(false);
    }
  };
  const removeChip = (val: unknown) => setValue(selectedValues.filter((v) => v !== val));
  const clear = () => setValue(multiple ? [] : undefined);

  const showSelectedItemsLabel = multiple && selectedChips.length > maxSelectedLabels;
  const isEmpty = multiple ? selectedChips.length === 0 : selectedLabel.length === 0;
  const iconSize = iconSizesMap[size];

  const onAnchorKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    if (['Enter', ' ', 'ArrowDown'].includes(event.key)) {
      event.preventDefault();
      setOpen(true);
    }
  };

  return (
    <ComboboxContext value={{ multiple, isSelected, select }}>
      <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
        <PopoverPrimitive.Anchor asChild>
          <div
            id={id}
            role="combobox"
            tabIndex={isLocked ? -1 : 0}
            aria-expanded={open}
            aria-haspopup="listbox"
            aria-disabled={disabled || undefined}
            aria-readonly={readOnly || undefined}
            aria-invalid={invalid || undefined}
            data-test-id={testId}
            data-disabled={disabled ? '' : undefined}
            className={cn(
              rootBaseClass,
              sizeClasses[size],
              'gap-1.5 outline-none',
              multiple && hasValue && 'h-auto min-h-10 py-1',
              multiple && 'overflow-hidden',
              isLocked && 'bg-bg-disabled text-text-disabled pointer-events-none cursor-default',
              className
            )}
            onClick={() => setOpen(!open)}
            onKeyDown={onAnchorKeyDown}
          >
            <ComboboxValue
              placeholder={placeholder}
              summary={
                showSelectedItemsLabel
                  ? selectedItemsLabel.replace(/\{0\}/g, String(selectedChips.length))
                  : undefined
              }
              chips={multiple ? selectedChips : undefined}
              removeLabel={removeLabel}
              canRemove={!isLocked}
              onRemove={removeChip}
              renderChip={props.renderChip}
              text={
                isEmpty
                  ? undefined
                  : (props.renderValue?.({ value, label: selectedLabel, selectedOption }) ??
                    selectedLabel)
              }
            />

            <ComboboxActions
              loading={loading}
              clearLabel={showClear && hasValue && !readOnly && !disabled ? clearLabel : undefined}
              onClear={clear}
              dropdownIcon={props.dropdownIcon}
              iconSize={iconSize}
            />
          </div>
        </PopoverPrimitive.Anchor>

        <ComboboxList
          searchable={searchable}
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder={searchPlaceholder}
          ignoreFilter={ignoreFilter}
          emptyMessage={emptyMessage}
          iconSize={iconSize}
          scrollable={!props.renderOptions}
        >
          {props.renderOptions?.({ getOptionValue, getOptionLabel, isLocked }) ?? (
            <ComboboxOptions
              options={options}
              getOptionValue={getOptionValue}
              getOptionLabel={getOptionLabel}
              multiple={multiple}
              disabled={isLocked}
            />
          )}
        </ComboboxList>
      </PopoverPrimitive.Root>
    </ComboboxContext>
  );
}
