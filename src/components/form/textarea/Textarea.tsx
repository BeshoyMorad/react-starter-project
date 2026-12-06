import { FieldShell, useFieldModel } from '@/components/form/shared';
import { Textarea as UITextarea } from '@/components/ui/textarea';
import type { TextareaProps } from './types';

export function Textarea({
  testId,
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
  onBlur,
  ...props
}: TextareaProps) {
  const model = useFieldModel<string | undefined>({ name, value, defaultValue, onValueChange });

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
        <UITextarea
          {...props}
          {...control}
          ref={model.ref}
          name={name}
          data-test-id={testId}
          value={model.value ?? ''}
          onChange={(event) => model.setValue(event.target.value)}
          onBlur={(event) => {
            model.onBlur();
            onBlur?.(event);
          }}
        />
      )}
    </FieldShell>
  );
}
