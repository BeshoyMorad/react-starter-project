import { useState } from 'react';
import { Icon } from '@/components/icon';
import { CustomColorPicker } from './CustomColorPicker';
import type { ColorPaletteProps } from './colorFieldState';

export interface ColorPaletteActions {
  onSelectPreset: (color: string) => void;
  onCopyColor: () => void;
  onOpenEyeDropper: () => void;
}

export function ColorPopoverContent({
  color,
  rgbDisplay,
  presets = [],
  showPresets = true,
  showCustomPicker = true,
  showEyeDropper = false,
  testId,
  isCopied,
  labels,
  onSelectPreset,
  onCopyColor,
  onOpenEyeDropper,
}: ColorPaletteProps & ColorPaletteActions) {
  const [isPickerExpanded, setPickerExpanded] = useState(true);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2.5 rounded-lg border border-neutral-200 bg-neutral-50 p-2 dark:border-neutral-800 dark:bg-neutral-900">
        <div
          className="size-8 shrink-0 rounded-md border border-neutral-300 shadow-xs dark:border-neutral-700"
          style={{ backgroundColor: color }}
        />
        <div className="min-w-0 flex-1">
          <p className="text-text-default text-xs font-semibold uppercase">{color}</p>
          <p className="text-text-caption text-[11px]">{rgbDisplay}</p>
        </div>
        <button
          type="button"
          className="text-text-caption hover:text-text-default flex size-7 items-center justify-center rounded-md hover:bg-neutral-200 dark:hover:bg-neutral-800"
          title={labels.copyColor}
          aria-label={labels.copyColor}
          onClick={onCopyColor}
        >
          <Icon icon={isCopied ? 'hugeicons--tick-01' : 'hugeicons--copy-01'} className="size-4" />
        </button>
      </div>

      {showPresets && presets.length > 0 && (
        <div className="space-y-1.5">
          <span className="text-text-caption text-[11px] font-medium tracking-wider uppercase">
            {labels.presets}
          </span>
          <div className="grid grid-cols-6 gap-1.5">
            {presets.map((preset) => (
              <button
                key={preset}
                type="button"
                data-test-id={`${testId}-preset-${preset}`}
                className="group focus:ring-primary-500 relative flex size-7 cursor-pointer items-center justify-center rounded-md border border-neutral-300 shadow-2xs transition-transform hover:scale-110 focus:ring-2 focus:outline-none dark:border-neutral-700"
                style={{ backgroundColor: preset }}
                title={preset}
                aria-label={preset}
                onClick={() => onSelectPreset(preset)}
              >
                {color.toLowerCase() === preset.toLowerCase() && (
                  <Icon icon="hugeicons--tick-01" className="size-3.5 text-white drop-shadow-md" />
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {showCustomPicker && (
        <div className="space-y-2 border-t border-neutral-200 pt-2.5 dark:border-neutral-800">
          <div className="flex items-center justify-between">
            <button
              type="button"
              data-test-id={`${testId}-picker-btn`}
              aria-expanded={isPickerExpanded}
              className="text-text-caption hover:text-text-default flex items-center gap-1.5 text-[11px] font-medium tracking-wider uppercase transition-colors"
              onClick={() => setPickerExpanded((expanded) => !expanded)}
            >
              <Icon icon="hugeicons--color-picker" className="size-3.5" />
              <span>{labels.customPicker}</span>
              <Icon
                icon={isPickerExpanded ? 'hugeicons--arrow-up-01' : 'hugeicons--arrow-down-01'}
                className="size-3 text-neutral-400"
              />
            </button>
            {showEyeDropper && (
              <button
                type="button"
                data-test-id={`${testId}-eyedropper-btn`}
                className="text-text-caption hover:text-text-default flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800"
                title={labels.pickFromScreen}
                onClick={onOpenEyeDropper}
              >
                <Icon icon="hugeicons--dropper" className="size-3.5" />
                <span>{labels.eyeDropper}</span>
              </button>
            )}
          </div>

          {isPickerExpanded && (
            <CustomColorPicker
              value={color}
              testId={testId}
              labels={labels}
              onValueChange={onSelectPreset}
            />
          )}
        </div>
      )}
    </div>
  );
}
