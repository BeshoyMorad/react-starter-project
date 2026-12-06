import { use, type ComponentProps, type ReactNode } from 'react';
import { Command } from 'cmdk';
import { cn } from '@/utils';
import { Icon } from '@/components/icon';

import { ComboboxContext, ItemContext } from './context';

export interface ComboboxItemProps extends Omit<
  ComponentProps<typeof Command.Item>,
  'value' | 'onSelect' | 'keywords'
> {
  value: unknown;
  /** The text the search matches against. */
  textValue: string;
}

/** One option. Must be inside a `Combobox` (its `renderOptions`). */
export function ComboboxItem({ value, textValue, className, ...props }: ComboboxItemProps) {
  const combobox = use(ComboboxContext);
  if (!combobox) throw new Error('ComboboxItem must be used inside <Combobox>.');
  const checked = combobox.isSelected(value);

  return (
    <ItemContext value={checked}>
      <Command.Item
        value={String(value)}
        keywords={[textValue]}
        data-state={checked ? 'checked' : 'unchecked'}
        onSelect={() => combobox.select(value)}
        className={cn(
          'hover:bg-bg-hovered data-[selected=true]:bg-bg-focused data-[state=checked]:bg-bg-default data-[selected=true]:data-[state=checked]:bg-bg-hovered relative flex cursor-pointer items-center gap-1 overflow-hidden rounded-sm border-none bg-transparent p-2 font-normal whitespace-nowrap transition-colors duration-200 data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50',
          className
        )}
        {...props}
      />
    </ItemContext>
  );
}

/** Rendered only while its item is selected. */
export function ComboboxItemIndicator({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
}) {
  const checked = use(ItemContext);
  return checked ? <span className={className}>{children}</span> : null;
}

/** The checkbox drawn before each option in multiple mode. */
export function CheckboxMark() {
  return (
    <span
      className="border-border-default bg-bg-surface group-data-[state=checked]:border-bg-primary-default group-data-[state=checked]:bg-bg-primary-default relative flex size-4 shrink-0 items-center justify-center rounded border transition-colors"
      aria-hidden="true"
    >
      <ComboboxItemIndicator className="flex items-center justify-center">
        <Icon
          testId="combobox-item-check-icon"
          icon="hugeicons--tick-02"
          className="text-text-base size-3"
        />
      </ComboboxItemIndicator>
    </span>
  );
}

interface ComboboxOptionsProps<Option> {
  options: Option[];
  getOptionValue: (option: Option) => unknown;
  getOptionLabel: (option: Option) => string;
  multiple: boolean;
  disabled: boolean;
}

/** The default list: one item per option, a checkbox in multiple mode, a tick in single mode. */
export function ComboboxOptions<Option>({
  options,
  getOptionValue,
  getOptionLabel,
  multiple,
  disabled,
}: ComboboxOptionsProps<Option>) {
  return options.map((option) => (
    <ComboboxItem
      key={String(getOptionValue(option))}
      value={getOptionValue(option) ?? ''}
      textValue={getOptionLabel(option)}
      className={cn(multiple && 'group gap-2')}
      disabled={disabled}
    >
      {multiple && <CheckboxMark />}
      <span className="flex-1 truncate">{getOptionLabel(option)}</span>
      {!multiple && (
        <ComboboxItemIndicator className="shrink-0">
          <Icon
            testId="combobox-item-check-icon"
            icon="hugeicons--tick-02"
            className="text-text-default size-4"
          />
        </ComboboxItemIndicator>
      )}
    </ComboboxItem>
  ));
}
