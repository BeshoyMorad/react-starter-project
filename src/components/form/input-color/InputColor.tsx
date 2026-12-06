import { FieldShell, useFieldModel } from '@/components/form/shared';
import { BaseInputColor } from './BaseInputColor';
import type { InputColorProps } from './types';

export function InputColor({
  name,
  label,
  description,
  required,
  containerClass,
  labelAction,
  value,
  defaultValue = '#3b82f6',
  onValueChange,
  id,
  ...props
}: InputColorProps) {
  // The default colour is what the user sees, so it is also the form's value.
  const model = useFieldModel<string | undefined>(
    { name, value, defaultValue, onValueChange },
    defaultValue
  );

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
        <BaseInputColor
          {...props}
          {...control}
          required={required}
          defaultValue={defaultValue}
          value={model.value}
          onValueChange={model.setValue}
          onBlur={model.onBlur}
        />
      )}
    </FieldShell>
  );
}
