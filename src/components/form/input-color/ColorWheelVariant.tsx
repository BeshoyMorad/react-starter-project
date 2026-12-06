import { cn } from '@/utils';
import { fillLabel } from '@/utils/labels';
import { ColorPalettePopover } from './ColorPalettePopover';
import { HexInput } from './HexInput';
import type { ColorFieldView } from './colorFieldView';

const WHEEL =
  'conic-gradient(from 0deg, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)';

/** A colour wheel that opens the palette, a circle showing the colour, and an optional input. */
export function ColorWheelVariant({ field }: { field: ColorFieldView }) {
  return (
    <div className={cn('inline-flex items-center gap-3', field.wrapperClass)}>
      <ColorPalettePopover
        {...field.palette}
        open={field.isPopoverOpen}
        onOpenChange={field.setPopoverOpen}
        trigger={
          <button
            type="button"
            disabled={field.disabled || field.readOnly}
            data-test-id={`${field.testId}-wheel-trigger`}
            title={field.text.chooseColor}
            className={cn(
              'group focus:ring-primary-500 relative flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-neutral-300 shadow-xs transition-transform hover:scale-110 focus:ring-2 focus:outline-none active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-700',
              field.wheelClass
            )}
            style={{ background: WHEEL }}
          >
            <span className="sr-only">{field.text.chooseColor}</span>
          </button>
        }
      />

      <div
        data-test-id={`${field.testId}-display`}
        className={cn(
          'size-8 shrink-0 rounded-full border border-neutral-300 shadow-xs dark:border-neutral-700',
          field.triggerClass
        )}
        style={{ backgroundColor: field.activeColor }}
        title={fillLabel(field.text.selectedColor, { color: field.activeColor })}
      />

      {field.shouldShowInput && (
        <HexInput
          field={field}
          className="inline-flex h-10 w-32 px-3 font-mono text-sm tracking-wider"
        />
      )}
    </div>
  );
}
