import { FieldShell, useFieldModel } from '@/components/form/shared';
import { BaseCheckboxGroup } from './BaseCheckboxGroup';
import type { CheckboxGroupProps } from './types';

export function CheckboxGroup({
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
}: CheckboxGroupProps) {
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
        <BaseCheckboxGroup
          {...props}
          {...control}
          value={model.value ?? []}
          onValueChange={model.setValue}
          onBlur={model.onBlur}
        />
      )}
    </FieldShell>
  );
}
