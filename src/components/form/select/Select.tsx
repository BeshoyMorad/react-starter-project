import { FieldShell, useFieldModel } from '@/components/form/shared';
import { Combobox, type ComboboxProps } from '@/components/ui/combobox';
import type { SelectProps } from './types';

export function Select<Option extends Record<string, unknown>, Value = unknown>(
  props: SelectProps<Option, Value>
) {
  const {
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
    showClear = false,
    ...comboboxProps
  } = props;
  const multiple = props.multiple === true;
  const model = useFieldModel<unknown>(
    { name, value, defaultValue, onValueChange: onValueChange as (value: unknown) => void },
    multiple ? [] : undefined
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
        <Combobox<Option>
          {...(comboboxProps as ComboboxProps<Option>)}
          id={control.id}
          invalid={control['aria-invalid']}
          showClear={showClear}
          multiple={multiple as false}
          // `null`, not `undefined`: the form owns the value even when it is empty (after a reset).
          value={(model.value ?? (multiple ? [] : null)) as never}
          onValueChange={(next: unknown) => {
            model.setValue(next);
            model.onBlur();
          }}
        />
      )}
    </FieldShell>
  );
}
