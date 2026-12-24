import type { MouseEvent, ReactNode } from 'react';
import type { MediaValue } from '@/types/media';
import type { DropzoneState } from '@/components/form/shared';
import type {
  BaseFormFieldProps,
  FieldControlProps,
  FieldValueProps,
  FormFieldValidationProps,
} from '@/components/form/types';
import type { ImageUploadLabels } from './labels';

export type ImageUploadSizePreset = 'logo' | 'smallLogo' | 'avatar' | 'default';

/** What a custom layout (`children` as a function) gets to draw the picker. */
export interface ImageUploadRenderState {
  previewUrl: string | null;
  hasMedia: boolean;
  displayHint: string;
  disabled: boolean;
  media: MediaValue;
  isDragging: boolean;
  dropState: DropzoneState;
  triggerFileInput: () => void;
  processFile: (file: File) => void;
  clearMedia: (event?: MouseEvent) => void;
}

export interface BaseImageUploadProps extends BaseFormFieldProps, Partial<FieldControlProps> {
  value: MediaValue | null;
  onValueChange: (value: MediaValue | null) => void;
  disabled?: boolean;
  placeholder?: string;
  sizePreset?: ImageUploadSizePreset;
  allowedTypes?: string[];
  crop?: boolean;
  cropAspectRatio?: number;
  maxSizeMb?: number;
  /** UI text; defaults are English. */
  labels?: Partial<ImageUploadLabels>;
  className?: string;
  /** Replaces the built-in layouts. */
  children?: (state: ImageUploadRenderState) => ReactNode;
}

export type ImageUploadProps = Omit<
  BaseImageUploadProps,
  'value' | 'onValueChange' | keyof FieldControlProps
> &
  FormFieldValidationProps &
  FieldValueProps<MediaValue | null> & { id?: string };

/** Shared by the two built-in layouts. */
export interface ImageUploadLayoutProps {
  previewUrl: string | null;
  hasMedia: boolean;
  disabled?: boolean;
  invalid?: boolean;
  displayHint?: string;
  testId?: string;
  labels: ImageUploadLabels;
  onTrigger: () => void;
  onClear: (event: MouseEvent) => void;
}
