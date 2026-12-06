import { useState } from 'react';
import dayjs from 'dayjs';
import { Popover } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { inputVariants } from '@/components/ui/input';
import { Icon } from '@/components/icon';
import { cn } from '@/utils';
import type { BaseDatePickerProps } from './types';
import { toLocalDate } from './toLocalDate';

export function BaseDatePicker({
  testId,
  value,
  onValueChange,
  onBlur,
  dateFormat = 'DD MMM, YYYY',
  minDate,
  maxDate,
  disabled = false,
  placeholder = 'Pick a date',
  className,
  id,
  inputRef,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
}: BaseDatePickerProps) {
  const [open, setOpen] = useState(false);
  const selected = toLocalDate(value);

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) onBlur?.();
      }}
      align="start"
      className="w-auto p-0"
      trigger={
        <Button
          ref={inputRef}
          id={id}
          aria-invalid={ariaInvalid}
          aria-describedby={ariaDescribedBy}
          disabled={disabled}
          testId={testId}
          variant="ghost"
          className={cn(
            inputVariants(),
            'aria-invalid:focus:ring-danger-300 inline-flex h-10 w-full justify-start px-2 py-2 text-sm hover:bg-transparent',
            !selected && 'text-text-disabled',
            className
          )}
        >
          <Icon icon="hugeicons--calendar-01" className="text-text-disabled me-2 size-5" />
          <span>{selected ? dayjs(selected).format(dateFormat) : placeholder}</span>
        </Button>
      }
    >
      <Calendar
        mode="single"
        autoFocus
        layout="month-and-year"
        defaultMonth={selected}
        selected={selected}
        minDate={minDate}
        maxDate={maxDate}
        onSelect={(date) => {
          onValueChange(date ?? null);
          setOpen(false);
        }}
      />
    </Popover>
  );
}
