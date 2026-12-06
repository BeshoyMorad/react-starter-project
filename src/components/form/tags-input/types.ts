import type { TagsInputProps as UITagsInputProps } from '@/components/ui/tags-input';
import type {
  BaseFormFieldProps,
  FieldValueProps,
  FormFieldValidationProps,
} from '@/components/form/types';

export type TagsInputProps = BaseFormFieldProps &
  FormFieldValidationProps &
  FieldValueProps<string[]> &
  Omit<UITagsInputProps, 'value' | 'onValueChange' | 'testId' | 'name'>;
