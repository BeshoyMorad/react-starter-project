import { FieldShell, useFieldModel } from '@/components/form/shared';
import { BaseInputText } from './BaseInputText';
import type { InputTextProps } from './types';

export function InputText({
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
}: InputTextProps) {
  const model = useFieldModel<string | number | undefined>({
    name,
    value,
    defaultValue,
    onValueChange,
  });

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
        <BaseInputText
          {...props}
          {...control}
          name={name}
          inputRef={model.ref}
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
