import type { ExamplesPageContent } from '@/modules/doc/shared/ExamplesPage';

const STEPS_CODE = `const steps: StepDefinition[] = [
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
];`;

export const MULTI_STEP_FORM_DOC: ExamplesPageContent = {
  title: 'Multi-Step Form',
  description:
    'A reusable form wizard for building multi-step forms with declarative step definitions, per-step validation, loading states, and optional form persistence.',
  importCode: `import { MultiStepForm, Field } from '@/components';
import type { StepDefinition } from '@/components';`,
  importDescription: 'Import MultiStepForm and the Field components.',
  examplesDescription:
    'Use MultiStepForm with reusable Field components and define validation rules for each step.',
  examples: [
    {
      key: 'basic',
      title: 'Basic Multi-Step Form',
      description:
        'Create a multi-step form by defining the fields and validation schema for each step, then render the step content with renderStep.',
      howToUse:
        'Define a StepDefinition for each step with its fields and schema, then return the matching Field components from renderStep(step, index).',
      codeArr: [
        { header: 'Steps', code: STEPS_CODE },
        {
          header: 'TSX',
          code: `<MultiStepForm
  testId="signup"
  steps={steps}
  loading={isSubmitting}
  onSubmit={onSubmit}
  renderStep={(_, index) =>
    index === 0 ? (
      <div className="space-y-4">
        <Field.Text name="username" label="Username" />
        <Field.Password name="password" label="Password" />
      </div>
    ) : (
      <div className="space-y-4">
        <Field.Text name="fullName" label="Full Name" />
        <Field.Number name="age" label="Age" />
        <Field.Select name="country" label="Country" options={countries} optionLabel="label" optionValue="value" />
      </div>
    )
  }
/>`,
        },
      ],
    },
    {
      key: 'validation',
      title: 'Step Definitions and Validation',
      description:
        'Each step can define its own fields and validation schema. The current step must pass validation before the user can continue.',
      howToUse:
        'Add the field names to the fields array and define the validation rules inside the step schema.',
      code: STEPS_CODE,
    },
    {
      key: 'persist',
      title: 'Persist Form Values',
      description:
        'Persist form values so users can continue where they left off after refreshing the page.',
      howToUse:
        'Pass a persist configuration with a unique key. Use excludeFields to prevent specific fields from being persisted.',
      code: `<MultiStepForm
  testId="signup"
  steps={steps}
  persist={{ key: 'user-form', excludeFields: ['password'] }}
  onSubmit={onSubmit}
  renderStep={renderStep}
/>`,
    },
  ],
};
