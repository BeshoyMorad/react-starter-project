import { useCallback, useEffect, useRef, useState } from 'react';
import { resolveApiError } from '@/utils/apiError';
import { error as errorToast } from '@/utils/toast';

/** Where a message that does not belong to a field is shown. */
export type ApiErrorDisplay = 'alert' | 'toast' | 'field';

/** The part of react-hook-form's `useForm()` result this hook needs. */
export interface ApiErrorForm {
  setError: (name: string, error: { type: string; message: string }) => void;
  clearErrors: (names: string[]) => void;
}

export interface UseApiErrorStateOptions {
  /** Puts errors on the form's fields: pass the `useForm()` result (or just those two methods). */
  form?: ApiErrorForm;
  /** The same for any other form library: it receives `{ name: message }`, `undefined` to clear. */
  setErrors?: (errors: Record<string, string | undefined>) => void;
  /** The names of the fields the form shows. Errors for other names are dropped. Default: keep all. */
  fields?: string[] | (() => string[]);
  /** Same, taken from a Yup schema (`schema.fields`). */
  schema?: { fields: object } | (() => { fields: object });
  /**
   * The field that receives a message with no field of its own ("Invalid email or password").
   * Setting it makes `display` default to `'field'`.
   */
  fallbackField?: string;
  /** Where a message with no field goes. Default: `'field'` with a `fallbackField`, else `'alert'`. */
  display?: ApiErrorDisplay;
  /** Used when the error has no message at all. */
  fallbackMessage?: string;
  /** Messages by HTTP status, used when the backend sent none: `{ 403: 'You cannot do this' }`. */
  statusMessages?: Record<number, string>;
  /** Scroll to and focus the first invalid field after field errors are set. Default `true`. */
  focus?: boolean;
  /** Called with the errors that were put on fields. */
  onFieldErrors?: (fieldErrors: Record<string, string>) => void;
  /** Called with the message and the error whenever a message is shown (alert, toast or field). */
  onMessage?: (message: string, error: unknown) => void;
  /** Cancelled requests (aborted fetches) are ignored. Set `false` to handle them like any error. */
  ignoreCancelled?: boolean;
}

/** What `handleApiError` accepts besides the error: a fallback message, or per-call overrides. */
export type HandleApiErrorOverrides =
  string | Pick<UseApiErrorStateOptions, 'display' | 'fallbackField' | 'fallbackMessage' | 'focus'>;

function formFields(options: UseApiErrorStateOptions): string[] | undefined {
  const { fields, schema } = options;
  if (fields) return typeof fields === 'function' ? fields() : fields;
  if (schema) return Object.keys((typeof schema === 'function' ? schema() : schema).fields);
  return undefined;
}

function focusFirstInvalidField() {
  // The fields mark themselves invalid on the next render.
  setTimeout(() => {
    const el = document.querySelector<HTMLElement>('[aria-invalid="true"]');
    el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    el?.focus({ preventScroll: true });
  }, 0);
}

/**
 * One place to deal with a failed request, for the three ways an app shows it: a message in an
 * alert (`errorMessage`), a toast, or errors on the form's fields. Give it the error and it
 * picks the right one:
 *
 * 1. a cancelled request is ignored;
 * 2. errors the backend sent for fields the form shows go on those fields;
 * 3. anything else is a message, shown where `display` says (alert, toast, or `fallbackField`).
 *
 * Returns `errorMessage` (for an alert, or `null`), `fieldErrors` (what it put on fields), `status`
 * (of the last error), `hasError`, `clearError` (also removes the field errors it set) and `handleApiError`.
 *
 * ```ts
 * const { errorMessage, handleApiError, clearError } = useApiErrorState({ form, fallbackField: 'email' });
 * mutation.mutate(values, { onError: handleApiError });
 * ```
 */
// eslint-disable-next-line max-lines-per-function
export function useApiErrorState(options: UseApiErrorStateOptions = {}) {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<number | undefined>();

  // `handleApiError` keeps one identity (safe as a mutation's `onError`) and reads the latest options.
  const latest = useRef(options);
  const shown = useRef<string[]>([]);
  useEffect(() => {
    latest.current = options;
  });

  const writeFields = useCallback((errors: Record<string, string | undefined>) => {
    const { form, setErrors } = latest.current;
    if (setErrors) setErrors(errors);
    else if (form) {
      for (const [name, message] of Object.entries(errors)) {
        if (message !== undefined) form.setError(name, { type: 'server', message });
      }
    }
  }, []);

  const clearError = useCallback(() => {
    const names = shown.current;
    shown.current = [];
    setErrorMessage(null);
    setStatus(undefined);
    setFieldErrors({});
    const { form, setErrors } = latest.current;
    if (names.length === 0) return;
    if (setErrors) setErrors(Object.fromEntries(names.map((name) => [name, undefined])));
    else form?.clearErrors(names);
  }, []);

  const handleApiError = useCallback(
    (err: unknown, overrides: HandleApiErrorOverrides = {}): void => {
      const opts = latest.current;
      const call = typeof overrides === 'string' ? { fallbackMessage: overrides } : overrides;
      const fallbackField = call.fallbackField ?? opts.fallbackField;
      const focus = call.focus ?? opts.focus ?? true;
      const canWrite = Boolean(opts.form || opts.setErrors);

      clearError();

      const resolution = resolveApiError(err, {
        fields: canWrite ? formFields(opts) : undefined,
        fallbackMessage: call.fallbackMessage ?? opts.fallbackMessage,
        statusMessages: opts.statusMessages,
      });
      if (resolution.cancelled && opts.ignoreCancelled !== false) return;
      setStatus(resolution.status);

      const putOnFields = (errors: Record<string, string>) => {
        shown.current = Object.keys(errors);
        setFieldErrors(errors);
        writeFields(errors);
        opts.onFieldErrors?.(errors);
        if (focus) focusFirstInvalidField();
      };

      if (canWrite && resolution.fieldErrors) return putOnFields(resolution.fieldErrors);

      const display = call.display ?? opts.display ?? (fallbackField ? 'field' : 'alert');
      opts.onMessage?.(resolution.message, err);

      if (display === 'field' && canWrite && fallbackField) {
        putOnFields({ [fallbackField]: resolution.message });
      } else if (display === 'toast') {
        errorToast(resolution.message);
      } else {
        setErrorMessage(resolution.message);
      }
    },
    [clearError, writeFields]
  );

  return {
    errorMessage,
    fieldErrors,
    status,
    hasError: errorMessage !== null || Object.keys(fieldErrors).length > 0,
    clearError,
    handleApiError,
  };
}
