import { useState } from 'react';
import * as yup from 'yup';
import { Button, Field, MultiStepForm, type StepDefinition } from '@/components';
import { ExamplesPage } from '@/modules/doc/shared/ExamplesPage';
import { MULTI_STEP_FORM_DOC } from './multi-step-form.doc';

interface Country extends Record<string, unknown> {
  label: string;
  value: string;
}

const countries: Country[] = [
  { label: 'Egypt', value: 'eg' },
  { label: 'United States', value: 'us' },
  { label: 'Canada', value: 'ca' },
];

const steps: StepDefinition[] = [
  {
    title: 'Account details',
    description: 'Setup your account',
    fields: ['username', 'password'],
    schema: yup.object({
      username: yup.string().required('Username is required'),
      password: yup
        .string()
        .required('Password is required')
        .min(8, 'Password must be at least 8 characters'),
    }),
  },
  {
    title: 'Personal information',
    description: 'Tell us about yourself',
    fields: ['fullName', 'age', 'country'],
    schema: yup.object({
      fullName: yup.string().required('Full name is required'),
      age: yup.number().required('Age is required').min(18, 'You must be at least 18'),
      country: yup.string().required('Country is required'),
    }),
  },
];

const renderStep = (_: StepDefinition, index: number) =>
  index === 0 ? (
    <div className="space-y-4">
      <Field.Text name="username" testId="msf-username" label="Username" />
      <Field.Password name="password" testId="msf-password" label="Password" />
    </div>
  ) : (
    <div className="space-y-4">
      <Field.Text name="fullName" testId="msf-full-name" label="Full Name" />
      <Field.Number name="age" testId="msf-age" label="Age" />
      <Field.Select<Country, string>
        name="country"
        testId="msf-country"
        label="Country"
        options={countries}
        optionLabel="label"
        optionValue="value"
      />
    </div>
  );

export default function MultiStepFormDoc() {
  const [submitted, setSubmitted] = useState<Record<string, unknown> | null>(null);
  const [run, setRun] = useState(0);

  return (
    <ExamplesPage
      content={MULTI_STEP_FORM_DOC}
      previews={{
        basic: (
          <div className="w-full space-y-4">
            {submitted ? (
              <div className="border-bg-success-default/20 bg-bg-success-default/5 space-y-4 rounded-xl border p-5">
                <h3 className="text-text-success font-semibold">Form submitted successfully</h3>
                <p className="text-text-secondary text-sm">
                  The following values were collected after completing all steps.
                </p>
                <pre
                  data-test-id="multi-step-result"
                  className="bg-bg-success-default/10 border-border-success overflow-x-auto rounded-lg border p-4 font-mono text-xs"
                >
                  {JSON.stringify(submitted, null, 2)}
                </pre>
                <Button
                  kind="outline"
                  testId="multi-step-reset"
                  variant="success"
                  onClick={() => {
                    setSubmitted(null);
                    setRun((count) => count + 1);
                  }}
                >
                  Start again
                </Button>
              </div>
            ) : (
              <MultiStepForm
                key={run}
                testId="multi-step-basic"
                steps={steps}
                onSubmit={(values) => setSubmitted(values)}
                renderStep={renderStep}
              />
            )}
          </div>
        ),
        validation: (
          <p className="text-text-secondary text-sm">
            Try the form above: Next shows the step&apos;s errors and stays on the step until its
            fields are valid.
          </p>
        ),
        persist: (
          <div className="w-full">
            <MultiStepForm
              testId="multi-step-persist"
              steps={steps}
              persist={{ key: 'doc-multi-step', excludeFields: ['password'] }}
              onSubmit={() => {}}
              renderStep={renderStep}
            />
            <p className="text-text-secondary mt-3 text-xs">
              Fill the first step, move on, then reload the page: the values come back (except the
              password).
            </p>
          </div>
        ),
      }}
    />
  );
}
