import type { ChangeEvent } from 'react';
import type { FieldControlProps } from '@/components/form/types';
import type { InputColorLabels } from './labels';
import type { ColorPaletteProps } from './colorFieldState';
import type { BaseInputColorProps } from './types';

/**
 * What `BaseInputColor` gives its variants. The variants only render; `BaseInputColor` owns the
 * behavior.
 */
export interface ColorFieldView {
  testId: string;
  disabled: boolean;
  readOnly: boolean;
  placeholder: string | undefined;
  value: string | undefined;
  activeColor: string;
  isValidHex: boolean;
  isColorInvalid: boolean;
  errorMessage: string;
  showError: boolean;
  isPopoverOpen: boolean;
  setPopoverOpen: (open: boolean) => void;
  isCopied: boolean;
  hasEyeDropper: boolean;
  shouldShowInput: boolean;
  shapeClass: string;
  rightPaddingClass: string;
  wrapperClass?: string;
  inputClass?: string;
  triggerClass?: string;
  wheelClass?: string;
  showEyeDropper: boolean;
  showCopy: boolean;
  text: InputColorLabels;
  palette: ColorPaletteProps & {
    onSelectPreset: (color: string) => void;
    onCopyColor: () => void;
    onOpenEyeDropper: () => void;
  };
  /** Props for the hex text input. */
  inputProps: Partial<FieldControlProps> & {
    onChange: (event: ChangeEvent<HTMLInputElement>) => void;
    onBlur: () => void;
  };
  openNativePicker: () => void;
  openEyeDropper: () => Promise<void>;
  copyColor: () => Promise<void>;
  renderSwatch?: BaseInputColorProps['renderSwatch'];
  renderActions?: BaseInputColorProps['renderActions'];
  renderError?: BaseInputColorProps['renderError'];
}
