import { FieldShell, useFieldModel } from '@/components/form/shared';
import { TagsInput as UITagsInput } from '@/components/ui/tags-input';
import type { TagsInputProps } from './types';

export function TagsInput({
  testId,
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
  onBlur,
  ...props
}: TagsInputProps) {
  const model = useFieldModel<string[]>({ name, value, defaultValue, onValueChange }, []);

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
        <UITagsInput
          {...props}
          {...control}
          ref={model.ref}
          testId={testId}
          value={model.value ?? []}
          onValueChange={model.setValue}
          onBlur={(event) => {
            model.onBlur();
            onBlur?.(event);
          }}
        />
      )}
    </FieldShell>
  );
}
