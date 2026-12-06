import { useState, type ReactNode } from 'react';
import { useForm, type DefaultValues, type FieldValues, type Resolver } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import type * as yup from 'yup';
import { Button } from '@/components';
import { Form } from '@/components/ui/form';

interface FormDemoProps<T extends FieldValues> {
  testId: string;
  schema: yup.AnyObjectSchema;
  defaultValues: DefaultValues<T>;
  submitLabel?: string;
  /** The fields; they bind to this form by `name`. */
  children: ReactNode;
}

/** A small live form for a field's "form integration" example: validates, then shows the values. */
export function FormDemo<T extends FieldValues>({
  testId,
  schema,
  defaultValues,
  submitLabel = 'Submit',
  children,
}: FormDemoProps<T>) {
  const form = useForm<T>({
    resolver: yupResolver(schema) as unknown as Resolver<T>,
    defaultValues,
  });
  const [submitted, setSubmitted] = useState<T | null>(null);

  return (
    <Form form={form} className="w-full space-y-4" onSubmit={(values) => setSubmitted(values)}>
      {children}
      <Button testId={`${testId}-submit`} type="submit">
        {submitLabel}
      </Button>
      {submitted && (
        <pre data-test-id={`${testId}-result`} className="bg-bg-default rounded-md p-3 text-xs">
          {JSON.stringify(submitted, null, 2)}
        </pre>
      )}
    </Form>
  );
}
