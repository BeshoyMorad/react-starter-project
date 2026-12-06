import { FieldShell, useFieldModel } from '@/components/form/shared';
import { BaseSwitch } from './BaseSwitch';
import type { SwitchProps } from './types';

export function Switch({
  name,
  description,
  required,
  containerClass,
  value,
  defaultValue,
  onValueChange,
  id,
  ...props
}: SwitchProps) {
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
        <BaseSwitch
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
