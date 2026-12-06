import { useState, type ComponentProps, type ReactNode } from 'react';
import { cn } from '@/utils';
import { Icon } from '@/components/icon';
import { inputVariants } from '@/components/ui/input';
import { addStep, clamp, formatNumberValue, parseNumber } from './parse';

export interface NumberFieldProps extends Omit<
  ComponentProps<'input'>,
  'value' | 'defaultValue' | 'onChange' | 'min' | 'max' | 'step'
> {
  value: number | undefined;
  onValueChange: (value: number | undefined) => void;
  min?: number;
  max?: number;
  step?: number;
  formatOptions?: Intl.NumberFormatOptions;
  /** The locale numbers are shown and read in. */
  locale?: string;
  hideSteppers?: boolean;
  /** Extra content placed inside the field (icons), positioned by the caller. */
  adornments?: ReactNode;
  testId?: string;
  rootClassName?: string;
  /** Spoken names of the − and + buttons. */
  decreaseLabel?: string;
  increaseLabel?: string;
}

/**
 * A number input: the user types freely, and the text is read back into a number on blur or
 * Enter (formatted, clamped to `min`/`max`). Arrow keys and the − / + buttons step by `step`.
 */
export function NumberField({
  value,
  onValueChange,
  min,
  max,
  step = 1,
  formatOptions,
  locale = 'en-US',
  hideSteppers = false,
  adornments,
  testId,
  className,
  rootClassName,
  decreaseLabel = 'Decrease',
  increaseLabel = 'Increase',
  disabled,
  onBlur,
  onKeyDown,
  ...inputProps
}: NumberFieldProps) {
  // The text while the user edits; `null` shows the formatted value.
  const [draft, setDraft] = useState<string | null>(null);

  const commit = (next: number | undefined) => {
    setDraft(null);
    const result = next === undefined ? undefined : clamp(next, min, max);
    if (result !== value) onValueChange(result);
  };
  const stepBy = (direction: 1 | -1) => commit(addStep(value ?? min ?? 0, step * direction));

  return (
    <div className={cn('grid gap-1.5', rootClassName)} data-slot="number-field">
      <div className="relative">
        {!hideSteppers && (
          <button
            type="button"
            tabIndex={-1}
            aria-label={decreaseLabel}
            data-slot="decrement"
            data-test-id={testId && `${testId}-decrement`}
            disabled={disabled || (min !== undefined && value !== undefined && value <= min)}
            className="absolute start-0 top-1/2 z-1 -translate-y-1/2 cursor-pointer px-2.5 disabled:cursor-not-allowed disabled:opacity-20"
            onClick={() => stepBy(-1)}
          >
            <Icon testId="number-field-decrement-icon" icon="hugeicons--minus-sign" />
          </button>
        )}

        {adornments}

        <input
          {...inputProps}
          type="text"
          inputMode="decimal"
          role="spinbutton"
          aria-valuenow={value}
          aria-valuemin={min}
          aria-valuemax={max}
          data-slot="input"
          data-test-id={testId}
          disabled={disabled}
          value={draft ?? formatNumberValue(value, locale, formatOptions)}
          className={cn(
            inputVariants(),
            'aria-invalid:focus:ring-danger-300 inline-flex h-10 w-full px-2 py-2 text-sm',
            className
          )}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={(event) => {
            if (draft !== null) commit(parseNumber(draft, locale, formatOptions));
            onBlur?.(event);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && draft !== null) {
              commit(parseNumber(draft, locale, formatOptions));
            } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
              event.preventDefault();
              stepBy(event.key === 'ArrowUp' ? 1 : -1);
            }
            onKeyDown?.(event);
          }}
        />

        {!hideSteppers && (
          <button
            type="button"
            tabIndex={-1}
            aria-label={increaseLabel}
            data-slot="increment"
            data-test-id={testId && `${testId}-increment`}
            disabled={disabled || (max !== undefined && value !== undefined && value >= max)}
            className="absolute end-0 top-1/2 z-1 -translate-y-1/2 cursor-pointer px-2.5 disabled:cursor-not-allowed disabled:opacity-20"
            onClick={() => stepBy(1)}
          >
            <Icon testId="number-field-increment-icon" icon="hugeicons--plus-sign" />
          </button>
        )}
      </div>
    </div>
  );
}
