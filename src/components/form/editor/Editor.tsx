import { FieldShell, useFieldModel } from '@/components/form/shared';
import { BaseEditor } from './BaseEditor';
import type { EditorProps } from './types';

export function Editor({
  name,
  label,
  description,
  required,
  containerClass,
  labelAction,
  value,
  defaultValue,
  onValueChange,
  onBlur,
  id,
  ...props
}: EditorProps) {
  const model = useFieldModel<string | undefined>({ name, value, defaultValue, onValueChange });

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
        <BaseEditor
          {...props}
          {...control}
          invalid={Boolean(model.error)}
          value={model.value}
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
