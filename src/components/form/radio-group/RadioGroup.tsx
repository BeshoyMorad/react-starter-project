import { FieldShell, useFieldModel } from '@/components/form/shared';
import { BaseRadioGroup } from './BaseRadioGroup';
import type { RadioGroupProps } from './types';

export function RadioGroup({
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
}: RadioGroupProps) {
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
        <BaseRadioGroup
          {...props}
          {...control}
          name={name}
          inputRef={model.ref}
          value={model.value}
          onValueChange={model.setValue}
          onBlur={model.onBlur}
        />
      )}
    </FieldShell>
  );
}
