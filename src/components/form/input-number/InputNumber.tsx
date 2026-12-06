import { FieldShell, useFieldModel } from '@/components/form/shared';
import { BaseInputNumber } from './BaseInputNumber';
import type { InputNumberProps } from './types';

export function InputNumber({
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
}: InputNumberProps) {
  const model = useFieldModel<number | undefined>({ name, value, defaultValue, onValueChange });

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
        <BaseInputNumber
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
