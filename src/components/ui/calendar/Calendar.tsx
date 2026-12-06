import type { ComponentProps } from 'react';
import {
  DayPicker,
  type ChevronProps,
  type DayButtonProps,
  type DropdownProps,
} from 'react-day-picker';
import { cn } from '@/utils';
import { Icon } from '@/components/icon';
import { buttonVariants } from '@/components/ui/button';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';

export type CalendarLayout = 'month-and-year' | 'month-only' | 'year-only';

const CAPTION_LAYOUT = {
  'month-and-year': 'dropdown',
  'month-only': 'dropdown-months',
  'year-only': 'dropdown-years',
} as const;

export type CalendarProps = ComponentProps<typeof DayPicker> & {
  /** Which parts of the heading are dropdowns. Without it the heading is plain text. */
  layout?: CalendarLayout;
  /** Days before it can't be picked, and the dropdowns start there. */
  minDate?: Date;
  /** Days after it can't be picked, and the dropdowns end there. */
  maxDate?: Date;
};

const yearsFromNow = (years: number) => {
  const date = new Date();
  date.setFullYear(date.getFullYear() + years);
  return date;
};

/** A month grid to pick dates (`mode="single"`, `"multiple"` or `"range"`). */
export function Calendar({
  className,
  classNames,
  layout,
  minDate,
  maxDate,
  startMonth,
  endMonth,
  disabled,
  dir,
  components,
  ...props
}: CalendarProps) {
  const outOfRange = [
    ...(minDate ? [{ before: minDate }] : []),
    ...(maxDate ? [{ after: maxDate }] : []),
  ];

  return (
    <DayPicker
      data-slot="calendar"
      // The page direction by default, so the arrows and arrow keys follow RTL.
      dir={dir ?? (typeof document === 'undefined' ? undefined : document.documentElement.dir)}
      captionLayout={layout ? CAPTION_LAYOUT[layout] : 'label'}
      startMonth={startMonth ?? minDate ?? yearsFromNow(-100)}
      endMonth={endMonth ?? maxDate ?? yearsFromNow(10)}
      disabled={
        outOfRange.length ? [...outOfRange, ...(disabled ? [disabled].flat() : [])] : disabled
      }
      className={cn('p-3', className)}
      classNames={{
        months: 'relative flex flex-col gap-y-4 sm:flex-row sm:gap-x-4 sm:gap-y-0',
        month: 'flex flex-col gap-4',
        nav: 'absolute inset-x-0 top-0 flex items-center justify-between gap-1',
        button_previous: cn(
          buttonVariants({ variant: 'ghost', outline: true }),
          'size-7 bg-transparent p-0 opacity-50 hover:opacity-100'
        ),
        button_next: cn(
          buttonVariants({ variant: 'ghost', outline: true }),
          'size-7 bg-transparent p-0 opacity-50 hover:opacity-100'
        ),
        month_caption: 'relative flex h-7 w-full items-center justify-center px-8',
        caption_label: 'text-sm font-medium',
        dropdowns: 'flex items-center justify-center gap-1 text-sm font-medium',
        month_grid: 'w-full border-collapse',
        weekdays: 'flex',
        weekday: 'text-text-disabled flex-1 rounded-md text-[0.8rem] font-medium',
        week: 'mt-2 flex w-full',
        day: 'relative flex-1 p-0 text-center text-sm focus-within:relative focus-within:z-20 has-data-selected:rounded-md',
        ...classNames,
      }}
      components={{
        Chevron: CalendarChevron,
        DayButton: CalendarDayButton,
        Dropdown: CalendarDropdown,
        ...components,
      }}
      {...props}
    />
  );
}

function CalendarChevron({ orientation, className }: ChevronProps) {
  // The day picker always asks for left (previous) and right (next); in RTL they point the other way.
  const icon = {
    left: 'hugeicons--arrow-left-01 rtl:rotate-180',
    right: 'hugeicons--arrow-right-01 rtl:rotate-180',
    up: 'hugeicons--arrow-up-01',
    down: 'hugeicons--arrow-down-01',
  }[orientation ?? 'left'];
  return <Icon icon={icon} className={className} />;
}

function CalendarDayButton({ day: _day, modifiers, className, ...props }: DayButtonProps) {
  return (
    <button
      data-slot="calendar-cell-trigger"
      data-today={modifiers.today || undefined}
      data-selected={modifiers.selected || undefined}
      data-disabled={modifiers.disabled || undefined}
      data-outside-view={modifiers.outside || undefined}
      className={cn(
        buttonVariants({ variant: 'ghost' }),
        'size-8 cursor-default p-0 font-normal aria-selected:opacity-100',
        '[&[data-today]:not([data-selected])]:bg-bg-primary-default-invert [&[data-today]:not([data-selected])]:text-text-primary',
        // Selected
        'data-selected:bg-bg-primary-default data-selected:text-text-base data-selected:opacity-100',
        // Disabled
        'data-disabled:text-text-disabled data-disabled:opacity-50',
        // Outside months
        'data-outside-view:text-text-disabled',
        className
      )}
      {...props}
    />
  );
}

/** Month and year pickers: a native select with the chosen label drawn on top. */
function CalendarDropdown({ options, value, className: _className, ...props }: DropdownProps) {
  const selected = options?.find((option) => option.value === value);
  return (
    <div className="relative **:data-[slot=native-select-icon]:end-1">
      <div className="pointer-events-none absolute inset-0 flex h-full items-center ps-2 text-sm">
        {selected?.label}
      </div>
      <NativeSelect
        className="relative h-8 ps-2 pe-6 text-xs text-transparent"
        value={value}
        {...props}
      >
        {options?.map((option) => (
          <NativeSelectOption key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </div>
  );
}
