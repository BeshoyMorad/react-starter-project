import { FieldShell, useFieldModel } from '@/components/form/shared';
import { BaseInputOtp } from './BaseInputOtp';
import type { InputOtpProps } from './types';

export function InputOtp({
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
}: InputOtpProps) {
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
        <BaseInputOtp
          {...props}
          {...control}
          name={name}
          inputRef={model.ref}
          value={model.value ?? ''}
          onValueChange={model.setValue}
          onBlur={model.onBlur}
        />
      )}
    </FieldShell>
  );
}
