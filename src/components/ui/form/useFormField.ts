import { createContext, use } from 'react';
import { useFormContext, useFormState } from 'react-hook-form';

export const FormFieldContext = createContext<{ name: string } | null>(null);
export const FormItemContext = createContext<{ id: string } | null>(null);

export function useFormField() {
  const field = use(FormFieldContext);
  const item = use(FormItemContext);
  const { getFieldState } = useFormContext();
  const formState = useFormState({ name: field?.name });
  if (!field || !item) throw new Error('useFormField must be used inside <FormField><FormItem>.');

  const { id } = item;
  return {
    id,
    name: field.name,
    formItemId: `${id}-form-item`,
    formDescriptionId: `${id}-form-item-description`,
    formMessageId: `${id}-form-item-message`,
    ...getFieldState(field.name, formState),
  };
}
