import type {
  BaseFormFieldProps,
  FieldControlProps,
  FieldValueProps,
  FormFieldSize,
  FormFieldValidationProps,
} from '@/components/form/types';
import type { EmojiPickerLabels } from './labels';
import type { EmojiSelection, SkinTone } from './emojiData';

export type { EmojiSelection, SkinTone };

/** The emoji list and the grid, shared by the panel and the field. */
export interface EmojiPickerPanelProps {
  /** The chosen emoji, marked in the grid. */
  value?: string | null;
  onSelect: (value: EmojiSelection) => void;
  /** Language of the emoji names and search (`en`, `es`, `fr`, `ja`...). Unknown ones use `en`. */
  locale?: string;
  /** Emojis per row. */
  columns?: number;
  /** The skin tone of people and hands (0 is the default yellow). Without it the panel keeps it. */
  skinTone?: SkinTone;
  onSkinToneChange?: (value: SkinTone) => void;
  /** Hides the skin tone buttons. */
  hideSkinTones?: boolean;
  /** Keeps the emojis chosen last in `localStorage`. Turn off for a picker that must not remember. */
  recent?: boolean;
  /** Where the recent emojis are kept, for pickers that should not share a list. */
  recentKey?: string;
  /** Emojis that are not offered. */
  exclude?: string[];
  labels?: Partial<EmojiPickerLabels>;
  testId?: string;
  className?: string;
}

export interface BaseEmojiPickerProps
  extends
    BaseFormFieldProps,
    Partial<FieldControlProps>,
    Omit<EmojiPickerPanelProps, 'testId' | 'value' | 'onSelect' | 'className'> {
  /** The chosen emoji, or an empty string for none. */
  value?: string | null;
  onValueChange: (value: string) => void;
  /** The emoji, its name and its code, for a project that stores more than the character. */
  onSelect?: (value: EmojiSelection) => void;
  onBlur?: () => void;
  placeholder?: string;
  /** Shows a button that clears the emoji. */
  clearable?: boolean;
  disabled?: boolean;
  /** Shows the emoji and does not let it change. */
  readOnly?: boolean;
  size?: FormFieldSize;
  /** Closes the panel after a choice. Default `true`. */
  closeOnSelect?: boolean;
  className?: string;
  inputRef?: (element: HTMLElement | null) => void;
}

export type EmojiPickerProps = Omit<
  BaseEmojiPickerProps,
  'value' | 'onValueChange' | keyof FieldControlProps | 'inputRef' | 'onBlur'
> &
  FormFieldValidationProps &
  FieldValueProps<string> & { id?: string; name?: string };
