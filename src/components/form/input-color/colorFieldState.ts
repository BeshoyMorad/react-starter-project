import { isValidHexColor } from './constants';
import type { InputColorLabels } from './labels';
import type { BaseInputColorProps } from './types';

/** What the variants need to render: everything is derived from the props and the value. */
export interface ColorPaletteProps {
  labels: InputColorLabels;
  color: string;
  rgbDisplay: string;
  presets?: string[];
  showPresets?: boolean;
  showCustomPicker?: boolean;
  showEyeDropper?: boolean;
  hasEyeDropper?: boolean;
  testId: string;
  isCopied: boolean;
}

type StateProps = Pick<
  BaseInputColorProps,
  | 'validate'
  | 'required'
  | 'errorMessage'
  | 'defaultValue'
  | 'showInput'
  | 'variant'
  | 'shape'
  | 'showEyeDropper'
  | 'showCopy'
> & { invalid?: boolean };

/** Derived state of the color field: validity, messages, normalized hex and layout classes. */
// eslint-disable-next-line max-lines-per-function
export function colorFieldState(
  props: StateProps,
  value: string | undefined,
  text: InputColorLabels
) {
  const trimmed = (value || '').trim();
  const isValidHex = Boolean(trimmed) && isValidHexColor(trimmed);
  const custom = typeof props.validate === 'function' ? props.validate(value || '') : undefined;

  const isColorInvalid =
    props.invalid !== undefined
      ? props.invalid
      : props.validate === false
        ? false
        : custom !== undefined
          ? typeof custom === 'string' || !custom
          : !trimmed
            ? Boolean(props.required)
            : !isValidHex;

  const errorMessage =
    props.errorMessage ||
    (typeof custom === 'string' ? custom : '') ||
    (!trimmed && props.required ? text.required : '') ||
    (trimmed && !isValidHex ? text.invalidHex : '');

  const activeColor = isValidHex && value ? value : props.defaultValue || '#3b82f6';
  const shouldShowInput =
    typeof props.showInput === 'boolean' ? props.showInput : props.variant === 'default';
  const shapeClass =
    props.shape === 'circle' || props.variant === 'wheel' ? 'rounded-full' : 'rounded-md';

  // Ensure 6-digit hex for native input: e.g. #fff -> #ffffff
  let hex = trimmed.startsWith('#') ? trimmed.slice(1) : trimmed;
  if (hex.length === 3)
    hex = hex
      .split('')
      .map((c) => c + c)
      .join('');
  const normalizedHex = /^[0-9A-Fa-f]{6}$/.test(hex) ? `#${hex.toLowerCase()}` : '#000000';

  const channel = (start: number) =>
    parseInt(normalizedHex.slice(1).slice(start, start + 2), 16) || 0;
  const rgbDisplay = `rgb(${channel(0)}, ${channel(2)}, ${channel(4)})`;

  // Room for the icon buttons rendered at the end of the input
  const buttons = Number(Boolean(props.showEyeDropper)) + Number(Boolean(props.showCopy));
  const rightPaddingClass = buttons === 2 ? 'pe-20' : buttons === 1 ? 'pe-11' : 'pe-3';

  return {
    isValidHex,
    isColorInvalid,
    errorMessage,
    activeColor,
    shouldShowInput,
    shapeClass,
    normalizedHex,
    rgbDisplay,
    rightPaddingClass,
  };
}
