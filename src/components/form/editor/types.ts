import type {
  BaseFormFieldProps,
  FieldControlProps,
  FieldValueProps,
  FormFieldValidationProps,
} from '@/components/form/types';
import type { EditorToolbarLabels } from './labels';

export interface BaseEditorProps extends BaseFormFieldProps, Partial<FieldControlProps> {
  /** The content as HTML; `''` when empty. */
  value: string | undefined;
  onValueChange: (value: string) => void;
  onBlur?: (event: FocusEvent) => void;
  onFocus?: (event: FocusEvent) => void;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  minHeight?: string;
  maxHeight?: string;
  className?: string;
  invalid?: boolean;
  /** Toolbar tooltip and link-popover text; defaults are English. */
  toolbarLabels?: Partial<EditorToolbarLabels>;
}

export type EditorProps = Omit<
  BaseEditorProps,
  'value' | 'onValueChange' | 'invalid' | keyof FieldControlProps
> &
  FormFieldValidationProps &
  FieldValueProps<string | undefined> & { id?: string };
