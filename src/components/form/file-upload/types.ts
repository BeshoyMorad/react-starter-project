import type { ReactNode } from 'react';
import type { MediaValue } from '@/types/media';
import type { DropzoneState } from '@/components/form/shared';
import type { FileUploadLabels } from './labels';
import type {
  BaseFormFieldProps,
  FieldControlProps,
  FieldValueProps,
  FormFieldValidationProps,
} from '@/components/form/types';

/** What a custom layout (`children` as a function) gets to draw the files and the picker. */
export interface FileUploadRenderState {
  files: { mediaVal: MediaValue; index: number }[];
  disabled: boolean;
  isAtMax: boolean;
  isDragging: boolean;
  dropState: DropzoneState;
  displayHint: string;
  triggerFileInput: () => void;
  processFiles: (files: File[]) => void;
  removeFile: (index: number) => void;
}

export interface BaseFileUploadProps extends Partial<FieldControlProps> {
  testId?: string;
  value: MediaValue[];
  onValueChange: (value: MediaValue[]) => void;
  disabled?: boolean;
  placeholder?: string;
  buttonLabel?: string;
  allowedTypes?: string[];
  maxFiles?: number;
  maxSizeMb?: number;
  hasDisplayHint?: boolean;
  hasPlaceholder?: boolean;
  /** UI text; defaults are English. */
  labels?: Partial<FileUploadLabels>;
  className?: string;
  /** Replaces the default button, hint and file rows. */
  children?: (state: FileUploadRenderState) => ReactNode;
}

export type FileUploadProps = Omit<
  BaseFileUploadProps,
  'testId' | 'value' | 'onValueChange' | keyof FieldControlProps
> &
  BaseFormFieldProps &
  FormFieldValidationProps &
  FieldValueProps<MediaValue[]> & { id?: string };
