import { FieldShell, useFieldModel } from '@/components/form/shared';
import type { MediaValue } from '@/types/media';
import { BaseFileUpload } from './BaseFileUpload';
import type { FileUploadProps } from './types';

export function FileUpload({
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
}: FileUploadProps) {
  const model = useFieldModel<MediaValue[]>({ name, value, defaultValue, onValueChange }, []);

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
        <BaseFileUpload
          {...props}
          {...control}
          value={model.value ?? []}
          onValueChange={(next) => {
            model.setValue(next);
            model.onBlur();
          }}
        />
      )}
    </FieldShell>
  );
}
