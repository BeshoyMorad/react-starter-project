import type { FileUploadLabels } from '@/components/form/file-upload/labels';
import type { ComponentProps } from 'react';
import type {
  BaseFormFieldProps,
  FieldValueProps,
  FormFieldValidationProps,
} from '@/components/form/types';

export type TextareaProps = BaseFormFieldProps &
  FormFieldValidationProps &
  FieldValueProps<string | undefined> &
  Omit<ComponentProps<'textarea'>, 'value' | 'defaultValue' | 'onChange' | 'name' | 'ref'>;

export interface TextAreaWithMediaProps {
  testId: string;
  /** The form path of the text. */
  textAreaName: string;
  /** The form path of the attachments (`MediaValue[]`). */
  mediaName: string;
  placeholder?: string;
  submitLabel?: string;
  containerClass?: string;
  loading?: boolean;
  disabled?: boolean;
  bordered?: boolean;
  hideAttachmentButton?: boolean;
  hideSaveButton?: boolean;
  /** UI text for attachments; defaults are English. */
  labels?: Partial<FileUploadLabels>;
}
