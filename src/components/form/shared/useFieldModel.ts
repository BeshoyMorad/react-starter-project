import { useEffect, useRef } from 'react';
import {
  useController,
  useForm,
  useFormContext,
  type Control,
  type FieldValues,
  type RefCallBack,
} from 'react-hook-form';
import type { FieldValueProps } from '@/components/form/types';
import { sameValue } from './sameValue';

interface ModelProps<T> extends FieldValueProps<T> {
  name?: string;
}

export interface FieldModel<T> {
  /** The one value the control reads. */
  value: T;
  /** Writes a new value (the user changed it). */
  setValue: (value: T) => void;
  /** The validation error, when the field is bound to a form by `name`. */
  error?: string;
  /** Marks the field touched. Put it on the control's `onBlur`. */
  onBlur: () => void;
  /** Lets the form focus the control on a failed submit. Put it on the control's `ref`. */
  ref: RefCallBack;
}

/**
 * The value of a form field, wherever it comes from. Every `Field.*` component uses it.
 *
 * - With `name` inside a `<Form>`, the field registers in that react-hook-form form: the form
 *   owns the value, validates it and shows its error. `value` / `onValueChange` on the same
 *   field stay in sync with it.
 * - Without `name`, it is a plain controlled (`value` + `onValueChange`) or uncontrolled
 *   (`defaultValue`) input: search boxes, filters.
 *
 * `empty` is the value an untouched field holds (`false` for a checkbox, `[]` for a list), so the
 * form submits what the user sees instead of `undefined`.
 */
export function useFieldModel<T>(props: ModelProps<T>, empty?: T): FieldModel<T> {
  const start = (props.value ?? props.defaultValue ?? empty) as T;
  const form = useFormContext<FieldValues>() as ReturnType<typeof useFormContext> | null;
  const bound = Boolean(props.name && form);

  // A one-field form of its own when there is no surrounding form: the same code path for both.
  const local = useForm<FieldValues>({ defaultValues: { value: start } });
  const control = (bound ? form?.control : local.control) as Control<FieldValues>;
  const name = bound ? (props.name as string) : 'value';
  const setFormValue = bound && form ? form.setValue : local.setValue;

  // The form's own initial value wins; `start` only fills an empty slot.
  const { field, fieldState } = useController({ control, name, defaultValue: start });
  const value = (field.value === undefined ? start : field.value) as T;

  // The last value both sides agreed on, so neither side echoes the other's change back.
  const synced = useRef<unknown>(value);
  const onValueChange = useRef(props.onValueChange);
  useEffect(() => {
    onValueChange.current = props.onValueChange;
  });

  // Parent → field: a new `value` from the parent replaces what the field holds.
  useEffect(() => {
    if (props.value === undefined || sameValue(props.value, synced.current)) return;
    synced.current = props.value;
    setFormValue(name, props.value, { shouldDirty: true });
  }, [props.value, name, setFormValue]);

  // Field → parent: a value set by the form (setValue, reset) reaches the parent too.
  useEffect(() => {
    if (sameValue(value, synced.current)) return;
    synced.current = value;
    onValueChange.current?.(value);
  }, [value]);

  return {
    value,
    setValue: (next: T) => {
      synced.current = next;
      field.onChange(next);
      onValueChange.current?.(next);
    },
    error: bound ? fieldState.error?.message : undefined,
    onBlur: field.onBlur,
    ref: field.ref,
  };
}
