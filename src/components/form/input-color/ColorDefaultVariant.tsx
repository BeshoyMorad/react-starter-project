import { cn } from '@/utils';
import { Icon } from '@/components/icon';
import { fillLabel } from '@/utils/labels';
import { ColorPalettePopover } from './ColorPalettePopover';
import { HexInput } from './HexInput';
import type { ColorFieldView } from './colorFieldView';

const iconButton =
  'text-text-caption hover:text-text-default flex size-7 items-center justify-center rounded-md transition-colors hover:bg-neutral-100 focus:outline-none dark:hover:bg-neutral-800';

/** A text input with the swatch inside it, copy / eye-dropper buttons and the error line. */
export function ColorDefaultVariant({ field }: { field: ColorFieldView }) {
  const swatch = field.renderSwatch?.({
    color: field.activeColor,
    isValid: field.isValidHex,
    isInvalid: field.isColorInvalid,
    isOpen: field.isPopoverOpen,
    openPopover: () => field.setPopoverOpen(true),
  }) ?? (
    <button
      type="button"
      disabled={field.disabled}
      data-test-id={`${field.testId}-swatch-trigger`}
      className={cn(
        'group focus:ring-primary-500 relative flex size-6 shrink-0 cursor-pointer items-center justify-center border shadow-xs transition-transform hover:scale-105 focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50',
        field.isColorInvalid
          ? 'border-danger-500 ring-danger-500 ring-1'
          : 'border-neutral-300 dark:border-neutral-700',
        field.shapeClass,
        field.triggerClass
      )}
      style={{ backgroundColor: field.activeColor }}
      title={
        field.isColorInvalid
          ? field.text.invalidColor
          : fillLabel(field.text.currentColor, { color: field.activeColor })
      }
    >
      {field.isColorInvalid && (field.value || '').trim().length > 0 && (
        <Icon icon="hugeicons--alert-circle" className="text-danger-500 size-3.5 drop-shadow-sm" />
      )}
      <span className="sr-only">{field.text.openPalette}</span>
    </button>
  );

  const actions =
    field.renderActions?.({
      color: field.activeColor,
      isCopied: field.isCopied,
      copyColor: field.copyColor,
      openEyeDropper: field.openEyeDropper,
      hasEyeDropper: field.hasEyeDropper,
    }) ??
    ((field.showEyeDropper || field.showCopy) && (
      <div className="absolute inset-y-0 end-2.5 flex items-center gap-1">
        {field.showEyeDropper && (
          <button
            type="button"
            tabIndex={-1}
            disabled={field.disabled || field.readOnly}
            data-test-id={`${field.testId}-eyedropper`}
            title={field.text.pickColorFromScreen}
            aria-label={field.text.pickColorFromScreen}
            className={cn(iconButton, 'disabled:opacity-40')}
            onClick={() => void field.openEyeDropper()}
          >
            <Icon icon="hugeicons--dropper" className="size-4" />
          </button>
        )}
        {field.showCopy && (
          <button
            type="button"
            tabIndex={-1}
            data-test-id={`${field.testId}-copy`}
            title={field.text.copyHex}
            aria-label={field.text.copyHex}
            className={iconButton}
            onClick={() => void field.copyColor()}
          >
            <Icon
              icon={field.isCopied ? 'hugeicons--tick-01' : 'hugeicons--copy-01'}
              className={field.isCopied ? 'size-4 text-emerald-500' : 'size-4'}
            />
          </button>
        )}
      </div>
    ));

  return (
    <div className="w-full">
      <div className={cn('relative flex w-full items-center', field.wrapperClass)}>
        <div className="absolute inset-y-0 start-2.5 z-10 flex items-center">
          <ColorPalettePopover
            {...field.palette}
            open={field.isPopoverOpen}
            onOpenChange={field.setPopoverOpen}
            trigger={swatch}
          />
        </div>

        <HexInput
          field={field}
          className={cn(
            'inline-flex h-10 w-full ps-11 font-mono text-sm tracking-wider',
            field.rightPaddingClass
          )}
        />

        {actions}
      </div>

      {field.renderError?.({ error: field.errorMessage, isInvalid: field.isColorInvalid }) ??
        (field.showError && (
          <p className="text-danger-500 mt-1 text-xs font-medium">{field.errorMessage}</p>
        ))}
    </div>
  );
}
