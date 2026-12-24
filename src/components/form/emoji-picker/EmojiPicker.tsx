import { FieldShell, useFieldModel } from '@/components/form/shared';
import { BaseEmojiPicker } from './BaseEmojiPicker';
import type { EmojiPickerProps } from './types';

export function EmojiPicker({
  name,
  label,
  description,
  required,
  containerClass,
  labelAction,
  value,
  defaultValue,
  onValueChange,
  id,
  ...props
}: EmojiPickerProps) {
  // An untouched field holds an empty string, so a form submits what it shows.
  const model = useFieldModel<string>({ name, value, defaultValue, onValueChange }, '');

  return (
    <FieldShell
      id={id}
      label={label}
      description={description}
      required={required}
      containerClass={containerClass}
      labelAction={labelAction}
      error={model.error}
    >
      {(control) => (
        <BaseEmojiPicker
          {...props}
          {...control}
          inputRef={model.ref}
          value={model.value}
          onValueChange={model.setValue}
          onBlur={model.onBlur}
        />
      )}
    </FieldShell>
  );
}
