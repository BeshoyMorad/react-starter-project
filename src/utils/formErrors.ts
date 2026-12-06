import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';

/**
 * Bridges `applyApiErrorToForm` (which hands over a `{ field: message }` map) to react-hook-form:
 * `applyApiErrorToForm(error, setFormErrors(form.setError), 'password')`.
 */
export function setFormErrors<T extends FieldValues>(setError: UseFormSetError<T>) {
  return (errors: Record<string, string | string[]>): void => {
    for (const [field, message] of Object.entries(errors)) {
      setError(field as Path<T>, {
        type: 'server',
        message: Array.isArray(message) ? message[0] : message,
      });
    }
  };
}
