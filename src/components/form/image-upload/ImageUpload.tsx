import { FieldShell, useFieldModel } from '@/components/form/shared';
import type { MediaValue } from '@/types/media';
import { BaseImageUpload } from './BaseImageUpload';
import type { ImageUploadProps } from './types';

export function ImageUpload({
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
}: ImageUploadProps) {
  const model = useFieldModel<MediaValue | null>(
    { name, value, defaultValue, onValueChange },
    null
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
        <BaseImageUpload
          {...props}
          {...control}
          value={model.value ?? null}
          onValueChange={(next) => {
            model.setValue(next);
            model.onBlur();
          }}
        />
      )}
    </FieldShell>
  );
}
