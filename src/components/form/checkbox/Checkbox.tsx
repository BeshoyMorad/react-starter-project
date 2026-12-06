import { FieldShell, useFieldModel } from '@/components/form/shared';
import { BaseCheckbox } from './BaseCheckbox';
import type { CheckboxProps } from './types';

export function Checkbox({
  name,
  description,
  required,
  containerClass,
  value,
  defaultValue,
  onValueChange,
  id,
  ...props
}: CheckboxProps) {
  const model = useFieldModel<boolean>({ name, value, defaultValue, onValueChange }, false);

  return (
    <FieldShell
      id={id}
      labelMode="none"
      description={description}
      required={required}
      containerClass={containerClass}
      error={model.error}
    >
      {(control) => (
        <BaseCheckbox
          {...props}
          {...control}
          name={name}
          inputRef={model.ref}
          value={Boolean(model.value)}
          onValueChange={model.setValue}
          onBlur={model.onBlur}
        />
      )}
    </FieldShell>
  );
}
