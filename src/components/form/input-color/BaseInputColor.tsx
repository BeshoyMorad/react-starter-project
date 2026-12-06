import { useState, useSyncExternalStore } from 'react';
import { cn } from '@/utils';
import { copyToClipboard } from '@/utils/clipboard';
import { mergeLabels } from '@/utils/labels';
import { defaultInputColorLabels } from './labels';
import { DEFAULT_PRESETS } from './constants';
import { colorFieldState } from './colorFieldState';
import { useInPageEyeDropper } from './useInPageEyeDropper';
import { ColorPalettePopover } from './ColorPalettePopover';
import { ColorDefaultVariant } from './ColorDefaultVariant';
import { ColorSwatchVariant } from './ColorSwatchVariant';
import { ColorWheelVariant } from './ColorWheelVariant';
import { EyeDropperOverlay } from './EyeDropperOverlay';
import type { ColorFieldView } from './colorFieldView';
import type { BaseInputColorProps } from './types';

interface EyeDropperApi {
  open: () => Promise<{ sRGBHex?: string }>;
}
const noSubscribe = () => () => {};
const hasNativeEyeDropper = () => typeof window !== 'undefined' && 'EyeDropper' in window;

// eslint-disable-next-line max-lines-per-function
export function BaseInputColor(props: BaseInputColorProps) {
  const {
    testId = 'input-color',
    value,
    onValueChange,
    onBlur,
    onValidate,
    defaultValue = '#3b82f6',
    placeholder = '#3b82f6',
    disabled = false,
    readOnly = false,
    presets = DEFAULT_PRESETS,
    showPresets = true,
    showCustomPicker = true,
    showEyeDropper = false,
    showCopy = true,
    variant = 'default',
    shape = 'square',
    labels,
    renderTrigger,
  } = props;
  const text = mergeLabels(defaultInputColorLabels, labels);
  const [nativeInput, setNativeInput] = useState<HTMLInputElement | null>(null);
  const [isCopied, setCopied] = useState(false);
  const [isPopoverOpen, setPopoverOpen] = useState(false);
  const [isTouched, setTouched] = useState(false);
  const hasEyeDropper = useSyncExternalStore(noSubscribe, hasNativeEyeDropper, () => false);
  const dropper = useInPageEyeDropper();

  const state = colorFieldState(
    {
      ...props,
      defaultValue,
      variant,
      shape,
      showEyeDropper,
      showCopy,
      invalid: props['aria-invalid'],
    },
    value,
    text
  );
  const locked = disabled || readOnly;

  /** A picked colour (preset, picker, eye dropper) is always a valid hex. */
  const commit = (color: string) => {
    setTouched(true);
    onValueChange(color);
    onValidate?.(true);
  };

  const openNativePicker = () => {
    if (!locked) nativeInput?.click();
  };

  const openEyeDropper = async () => {
    if (locked || !showEyeDropper) return;
    setPopoverOpen(false);
    if (hasNativeEyeDropper()) {
      try {
        const Ctor = (window as unknown as { EyeDropper: new () => EyeDropperApi }).EyeDropper;
        const result = await new Ctor().open();
        if (result?.sRGBHex) commit(result.sRGBHex);
      } catch {
        // User canceled eyedropper
      }
    } else {
      dropper.start(commit);
    }
  };

  const copyColor = async () => {
    if (!value || !(await copyToClipboard(value))) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const field: ColorFieldView = {
    testId,
    disabled,
    readOnly,
    placeholder,
    value,
    activeColor: state.activeColor,
    isValidHex: state.isValidHex,
    isColorInvalid: state.isColorInvalid,
    errorMessage: state.errorMessage,
    showError: isTouched && state.isColorInvalid && Boolean(state.errorMessage),
    isPopoverOpen,
    setPopoverOpen,
    isCopied,
    hasEyeDropper,
    shouldShowInput: state.shouldShowInput,
    shapeClass: state.shapeClass,
    rightPaddingClass: state.rightPaddingClass,
    wrapperClass: props.wrapperClass,
    inputClass: props.inputClass,
    triggerClass: props.triggerClass,
    wheelClass: props.wheelClass,
    showEyeDropper,
    showCopy,
    text,
    palette: {
      labels: text,
      color: state.activeColor,
      rgbDisplay: state.rgbDisplay,
      presets,
      showPresets,
      showCustomPicker,
      showEyeDropper,
      hasEyeDropper,
      testId,
      isCopied,
      onSelectPreset: (color) => !locked && commit(color),
      onCopyColor: () => void copyColor(),
      onOpenEyeDropper: () => void openEyeDropper(),
    },
    inputProps: {
      id: props.id,
      'aria-describedby': props['aria-describedby'],
      onChange: (event) => {
        setTouched(true);
        let next = event.target.value.trim();
        if (next && !next.startsWith('#')) next = `#${next}`;
        onValueChange(next);
        onValidate?.(
          !colorFieldState({ ...props, defaultValue, invalid: props['aria-invalid'] }, next, text)
            .isColorInvalid
        );
      },
      onBlur: () => {
        setTouched(true);
        onBlur?.();
      },
    },
    openNativePicker,
    openEyeDropper,
    copyColor,
    renderSwatch: props.renderSwatch,
    renderActions: props.renderActions,
    renderError: props.renderError,
  };

  return (
    <div
      className={cn(
        'relative',
        variant === 'default' ? 'w-full' : 'inline-flex items-center gap-3'
      )}
    >
      {/* Hidden native color input, for browsers' own colour dialog */}
      <input
        ref={setNativeInput}
        type="color"
        value={state.normalizedHex}
        tabIndex={-1}
        aria-hidden="true"
        className="pointer-events-none sr-only absolute inset-0 size-0"
        disabled={locked}
        onChange={(event) => commit(event.target.value)}
      />

      {renderTrigger ? (
        <div className={cn('inline-flex items-center gap-3', props.wrapperClass)}>
          <ColorPalettePopover
            {...field.palette}
            open={isPopoverOpen}
            onOpenChange={setPopoverOpen}
            trigger={renderTrigger({
              color: state.activeColor,
              isValid: state.isValidHex,
              isInvalid: state.isColorInvalid,
              errorMessage: state.errorMessage,
              isOpen: isPopoverOpen,
              openPopover: () => setPopoverOpen(true),
              closePopover: () => setPopoverOpen(false),
              openNativePicker,
              openEyeDropper,
              disabled: locked,
            })}
          />
        </div>
      ) : variant === 'wheel' ? (
        <ColorWheelVariant field={field} />
      ) : variant === 'swatch' ? (
        <ColorSwatchVariant field={field} />
      ) : (
        <ColorDefaultVariant field={field} />
      )}

      {dropper.isActive && (
        <EyeDropperOverlay x={dropper.x} y={dropper.y} hex={dropper.hex} hint={text.pickHint} />
      )}
    </div>
  );
}
