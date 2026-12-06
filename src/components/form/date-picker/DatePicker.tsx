import { FieldShell, useFieldModel } from '@/components/form/shared';
import { BaseDatePicker } from './BaseDatePicker';
import type { DateInput, DatePickerProps } from './types';

export function DatePicker({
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
}: DatePickerProps) {
  const model = useFieldModel<DateInput>({ name, value, defaultValue, onValueChange }, null);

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
        <BaseDatePicker
          {...props}
          {...control}
          inputRef={model.ref}
          value={model.value}
          onValueChange={model.setValue}
          onBlur={model.onBlur}
        />
      )}
    </FieldShell>
  );
}
