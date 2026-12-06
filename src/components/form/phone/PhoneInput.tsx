import { FieldShell, useFieldModel } from '@/components/form/shared';
import { BasePhoneInput } from './BasePhoneInput';
import type { PhoneInputProps } from './types';

export function PhoneInput({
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
}: PhoneInputProps) {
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
        <BasePhoneInput
          {...props}
          {...control}
          inputRef={model.ref}
          value={model.value ?? ''}
          onValueChange={model.setValue}
          onBlur={model.onBlur}
        />
      )}
    </FieldShell>
  );
}
