import { useId } from 'react';
import { Slider, type SliderMark } from '@/components/ui/slider';
import { mergeLabels } from '@/utils/labels';
import { cn } from '@/utils';
import { defaultSliderLabels } from './labels';
import type { BaseSliderProps } from './types';

/** A slider with one thumb (a number) or two (`[from, to]`), with its value label and marks. */
// Labels on every tick would overlap: label every n-th tick, n being a divisor of the step count
// near steps / 5, so the first and last tick are always labelled.
const labelEvery = (steps: number) => {
  let every = Math.max(1, Math.ceil(steps / 5));
  while (steps % every !== 0) every += 1;
  return every;
};

export function BaseSlider({
  testId,
  value,
  onValueChange,
  onValueCommit,
  onBlur,
  range = false,
  min = 0,
  max = 100,
  step = 1,
  minStepsBetweenThumbs = 0,
  orientation = 'horizontal',
  inverted = false,
  dir,
  size = 'default',
  disabled = false,
  readOnly = false,
  marks,
  showValue = false,
  formatValue,
  labels,
  className,
  id,
  name,
  inputRef,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
}: BaseSliderProps) {
  const generatedId = useId();
  const resolvedId = id ?? generatedId;
  const text = mergeLabels(defaultSliderLabels, labels);
  const isRange = range || Array.isArray(value);
  const clamp = (entry: number) => Math.min(max, Math.max(min, entry));

  // The list the control shows: always a list, a number again for a single slider.
  const current: number[] = Array.isArray(value)
    ? value.map(clamp)
    : typeof value === 'number' && Number.isFinite(value)
      ? isRange
        ? [clamp(value), max]
        : [clamp(value)]
      : isRange
        ? [min, max]
        : [min];

  const emit = (next: number[], handler?: (value: number | number[]) => void) => {
    if (readOnly || disabled) return;
    handler?.(isRange ? next : (next[0] ?? min));
  };

  const format = (entry: number) => formatValue?.(entry) ?? String(entry);
  const valueText =
    current.length === 2
      ? `${format(current[0] ?? min)} – ${format(current[1] ?? max)}`
      : format(current[0] ?? min);

  let resolvedMarks: SliderMark[] | undefined;
  if (marks === true) {
    const steps = Math.floor((max - min) / step);
    if (steps >= 1 && steps <= 20) {
      const every = labelEvery(steps);
      resolvedMarks = Array.from({ length: steps + 1 }, (_, index) => {
        const entry = min + index * step;
        return index % every === 0 ? { value: entry, label: format(entry) } : { value: entry };
      });
    }
  } else if (marks) {
    resolvedMarks = marks.map((mark) =>
      typeof mark === 'number' ? { value: mark, label: format(mark) } : mark
    );
  }

  return (
    <div className={cn('w-full', orientation === 'vertical' && 'h-full w-auto', className)}>
      {showValue && (
        <output
          htmlFor={resolvedId}
          data-test-id={`${testId}-value`}
          className="text-text-secondary mb-1 block text-end text-sm tabular-nums"
        >
          {valueText}
        </output>
      )}

      <Slider
        ref={inputRef}
        id={resolvedId}
        name={name}
        value={current}
        min={min}
        max={max}
        step={step}
        minStepsBetweenThumbs={minStepsBetweenThumbs}
        orientation={orientation}
        inverted={inverted}
        dir={dir}
        size={size}
        disabled={disabled}
        marks={resolvedMarks}
        thumbLabels={current.length === 2 ? [text.from, text.to] : [labels?.value]}
        valueText={(entry) => format(entry)}
        data-test-id={testId}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        aria-readonly={readOnly || undefined}
        onBlur={onBlur}
        onValueChange={(next) => emit(next, onValueChange)}
        onValueCommit={(next) => emit(next, onValueCommit)}
      />
    </div>
  );
}
