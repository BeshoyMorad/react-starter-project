import { cn } from '@/utils';
import { fillLabel } from '@/utils/labels';
import { ColorPalettePopover } from './ColorPalettePopover';
import { HexInput } from './HexInput';
import type { ColorFieldView } from './colorFieldView';

/** A swatch button that opens the palette, with an optional hex input. */
export function ColorSwatchVariant({ field }: { field: ColorFieldView }) {
  return (
    <div className={cn('inline-flex items-center gap-3', field.wrapperClass)}>
      <ColorPalettePopover
        {...field.palette}
        open={field.isPopoverOpen}
        onOpenChange={field.setPopoverOpen}
        trigger={
          <button
            type="button"
            disabled={field.disabled}
            data-test-id={`${field.testId}-swatch-trigger`}
            className={cn(
              'group focus:ring-primary-500 relative flex size-8 shrink-0 cursor-pointer items-center justify-center border border-neutral-300 shadow-xs transition-transform hover:scale-110 focus:ring-2 focus:outline-none active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 dark:border-neutral-700',
              field.shapeClass,
              field.triggerClass
            )}
            style={{ backgroundColor: field.activeColor }}
            title={fillLabel(field.text.currentColor, { color: field.activeColor })}
          >
            <span className="sr-only">{field.text.openPalette}</span>
          </button>
        }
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
