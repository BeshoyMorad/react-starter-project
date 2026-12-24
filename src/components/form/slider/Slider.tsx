import { FieldShell, useFieldModel } from '@/components/form/shared';
import { BaseSlider } from './BaseSlider';
import type { SliderProps } from './types';

export function Slider({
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
}: SliderProps) {
  // An untouched slider holds its minimum (both ends for a range), so a form submits what it shows.
  const min = props.min ?? 0;
  const max = props.max ?? 100;
  const model = useFieldModel<number | number[]>(
    { name, value, defaultValue, onValueChange },
    props.range ? [min, max] : min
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
        <BaseSlider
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
