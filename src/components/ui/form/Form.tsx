import { useId, type ComponentProps } from 'react';
import { Slot } from 'radix-ui';
import {
  Controller,
  FormProvider,
  type ControllerProps,
  type FieldPath,
  type FieldValues,
  type SubmitErrorHandler,
  type SubmitHandler,
  type UseFormReturn,
} from 'react-hook-form';
import { cn } from '@/utils';
import { Label } from '@/components/ui/label';
import { FormFieldContext, FormItemContext, useFormField } from './useFormField';

export interface FormProps<T extends FieldValues> extends Omit<
  ComponentProps<'form'>,
  'onSubmit' | 'onInvalid'
> {
  /** The form from `useForm({ resolver: yupResolver(schema) })`. */
  form: UseFormReturn<T>;
  /** Runs with the valid values; it does not run while the schema fails. */
  onSubmit: SubmitHandler<T>;
  /** Runs with the errors when the schema fails on submit. */
  onInvalid?: SubmitErrorHandler<T>;
}

/** A `<form>` that gives its fields to `Field.*` (bound by `name`) and validates on submit. */
export function Form<T extends FieldValues>({
  form,
  onSubmit,
  onInvalid,
  children,
  ...props
}: FormProps<T>) {
  return (
    <FormProvider {...form}>
      {/* The schema validates; the browser's own validation would block it. */}
      <form noValidate onSubmit={form.handleSubmit(onSubmit, onInvalid)} {...props}>
        {children}
      </form>
    </FormProvider>
  );
}

// The parts below are for composing a field by hand around any control (shadcn style). The
// `Field.*` components already do this for you.

export function FormField<T extends FieldValues, N extends FieldPath<T>>(
  props: ControllerProps<T, N>
) {
  return (
    <FormFieldContext value={{ name: props.name }}>
      <Controller {...props} />
    </FormFieldContext>
  );
}

export function FormItem({ className, ...props }: ComponentProps<'div'>) {
  const id = useId();
  return (
    <FormItemContext value={{ id }}>
      <div data-slot="form-item" className={cn('space-y-2', className)} {...props} />
    </FormItemContext>
  );
}

export function FormLabel({ className, ...props }: ComponentProps<typeof Label>) {
  const { error, formItemId } = useFormField();
  return (
    <Label
      data-slot="form-label"
      data-error={Boolean(error)}
      className={cn(
        'data-[error=true]:text-text-danger text-text-default text-base font-medium capitalize',
        className
      )}
      htmlFor={formItemId}
      {...props}
    />
  );
}

export function FormControl(props: ComponentProps<typeof Slot.Root>) {
  const { error, formItemId, formDescriptionId, formMessageId } = useFormField();
  return (
    <Slot.Root
      data-slot="form-control"
      id={formItemId}
      aria-describedby={error ? `${formDescriptionId} ${formMessageId}` : formDescriptionId}
      aria-invalid={Boolean(error)}
      {...props}
    />
  );
}

export function FormDescription({ className, ...props }: ComponentProps<'p'>) {
  const { formDescriptionId } = useFormField();
  return (
    <p
      id={formDescriptionId}
      data-slot="form-description"
      className={cn('text-text-default text-sm', className)}
      {...props}
    />
  );
}

export function FormMessage({ className, children, ...props }: ComponentProps<'p'>) {
  const { error, formMessageId } = useFormField();
  const body = error ? String(error.message ?? '') : children;
  if (!body) return null;
  return (
    <p
      id={formMessageId}
      data-slot="form-message"
      className={cn('text-text-danger text-sm', className)}
      {...props}
    >
      {body}
    </p>
  );
}
