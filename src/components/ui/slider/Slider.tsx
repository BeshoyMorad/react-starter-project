import type { ComponentProps } from 'react';
import { Slider as SliderPrimitive } from 'radix-ui';
import { cva } from 'class-variance-authority';
import { cn } from '@/utils';

export interface SliderMark {
  value: number;
  /** Text under (or beside, when vertical) the tick. Without it only the tick shows. */
  label?: string;
}

const rootVariants = cva(
  'relative flex touch-none items-center select-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-40 data-[orientation=vertical]:flex-col aria-invalid:[&_[data-slot=slider-thumb]]:border-border-danger',
  {
    variants: {
      size: {
        small: 'data-[orientation=horizontal]:h-4 data-[orientation=vertical]:w-4',
        default: 'data-[orientation=horizontal]:h-5 data-[orientation=vertical]:w-5',
        large: 'data-[orientation=horizontal]:h-6 data-[orientation=vertical]:w-6',
      },
    },
    defaultVariants: { size: 'default' },
  }
);

const trackVariants = cva(
  'bg-bg-pressed relative grow overflow-hidden rounded-full data-[orientation=vertical]:h-full',
  {
    variants: {
      size: {
        small: 'data-[orientation=horizontal]:h-1 data-[orientation=vertical]:w-1',
        default: 'data-[orientation=horizontal]:h-1.5 data-[orientation=vertical]:w-1.5',
        large: 'data-[orientation=horizontal]:h-2 data-[orientation=vertical]:w-2',
      },
    },
    defaultVariants: { size: 'default' },
  }
);

const thumbVariants = cva(
  'bg-bg-surface border-bg-primary-default block shrink-0 rounded-full border-2 shadow-xs transition-[box-shadow] outline-none hover:ring-4 hover:ring-bg-primary-default/20 focus-visible:ring-4 focus-visible:ring-border-ring/50 disabled:pointer-events-none',
  {
    variants: {
      size: { small: 'size-3.5', default: 'size-4', large: 'size-5' },
    },
    defaultVariants: { size: 'default' },
  }
);

const ROW_HEIGHT = { small: 'h-4', default: 'h-5', large: 'h-6' } as const;

export interface SliderProps extends Omit<ComponentProps<typeof SliderPrimitive.Root>, 'dir'> {
  size?: 'small' | 'default' | 'large';
  dir?: 'ltr' | 'rtl';
  /** One accessible name per thumb (a range has two: "Minimum", "Maximum"). */
  thumbLabels?: (string | undefined)[];
  /** The text a screen reader says for a value, e.g. `$20`. */
  valueText?: (value: number, index: number) => string;
  /** Ticks along the track, each with an optional label. */
  marks?: SliderMark[];
}

export function Slider({
  className,
  size = 'default',
  thumbLabels,
  valueText,
  marks,
  dir,
  min = 0,
  max = 100,
  orientation = 'horizontal',
  inverted = false,
  value,
  defaultValue,
  ...props
}: SliderProps) {
  const direction =
    dir ??
    (typeof document !== 'undefined' && document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr');
  const values = value ?? defaultValue ?? [min];
  const isVertical = orientation === 'vertical';
  const hasMarkLabels = marks?.some((mark) => mark.label);

  const percent = (mark: number) => {
    const raw = ((mark - min) / (max - min || 1)) * 100;
    return Math.min(100, Math.max(0, inverted ? 100 - raw : raw));
  };

  return (
    <div
      data-slot="slider-wrapper"
      className={cn(
        'relative w-full',
        isVertical && 'h-full w-auto',
        hasMarkLabels && !isVertical && 'pb-6',
        hasMarkLabels && isVertical && 'pe-10'
      )}
    >
      <SliderPrimitive.Root
        data-slot="slider"
        {...props}
        value={value}
        defaultValue={defaultValue}
        min={min}
        max={max}
        orientation={orientation}
        inverted={inverted}
        dir={direction}
        className={cn(rootVariants({ size }), className)}
      >
        <SliderPrimitive.Track data-slot="slider-track" className={trackVariants({ size })}>
          <SliderPrimitive.Range
            data-slot="slider-range"
            className="bg-bg-primary-default absolute data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full"
          />
        </SliderPrimitive.Track>
        {values.map((current, index) => (
          <SliderPrimitive.Thumb
            // The thumbs are positional: the first is always the first.
            key={index}
            data-slot="slider-thumb"
            aria-label={thumbLabels?.[index]}
            aria-valuetext={valueText?.(current, index)}
            className={thumbVariants({ size })}
          />
        ))}
      </SliderPrimitive.Root>

      {marks?.length ? (
        <div
          data-slot="slider-marks"
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute',
            isVertical ? 'inset-y-0 end-0 w-8' : 'inset-x-0 top-0'
          )}
        >
          {marks.map((mark) => (
            <span
              key={mark.value}
              style={
                isVertical
                  ? { bottom: `${percent(mark.value)}%` }
                  : { insetInlineStart: `${percent(mark.value)}%` }
              }
              className={cn(
                'absolute flex items-center',
                isVertical
                  ? 'start-0 translate-y-1/2 flex-row gap-2'
                  : 'top-0 -translate-x-1/2 flex-col rtl:translate-x-1/2'
              )}
            >
              <span className={cn('flex items-center', !isVertical && ROW_HEIGHT[size])}>
                <span className="bg-border-base block size-1 rounded-full" />
              </span>
              {mark.label && (
                <span className="text-text-secondary text-xs whitespace-nowrap">{mark.label}</span>
              )}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
