import type { ExamplesPageContent } from '@/modules/doc/shared/ExamplesPage';

const SCHEMA_CODE = `const schema = yup.object({
  username: yup
    .string()
    .required('Username is required')
    .min(3, 'Username must be at least 3 characters'),
  password: yup
    .string()
    .required('Password is required')
    .min(6, 'Password must be at least 6 characters'),
});

const form = useForm({
  resolver: yupResolver(schema),
  defaultValues: { username: '', password: '' },
});`;

export const FORM_DOC: ExamplesPageContent = {
  title: 'Form',
  description:
    'A form component built with react-hook-form that provides form state management, validation, and submission handling. Use it with the Field components to build consistent and validated forms.',
  importCode: `import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Field } from '@/components';
import { Form } from '@/components/ui/form';`,
  importDescription:
    'Import useForm and the yup resolver, the Form component, and the Field components from the project component library.',
  examplesDescription:
    'Learn how to create a form, handle submitted values, add validation, and combine everything into a complete form.',
  examples: [
    {
      key: 'basic',
      title: 'Basic Form',
      description:
        'Create a basic form by placing Field components inside the Form component. Each field must have a unique name.',
      howToUse:
        'Pass the form from useForm to Form. The name prop on each Field identifies the value in the form state.',
      code: `const form = useForm({ defaultValues: { username: '', password: '' } });

<Form form={form} onSubmit={() => {}} className="space-y-4">
  <Field.Text label="Username" name="username" testId="username" placeholder="shadcn" />
  <Field.Password label="Password" name="password" testId="password" placeholder="••••••••" />
  <Button testId="submit" type="submit">Submit</Button>
</Form>`,
    },
    {
      key: 'submit',
      title: 'Submit Form',
      description:
        'Handle form submission with the onSubmit prop. The handler receives an object containing the values of all fields.',
      howToUse:
        'Pass a handler to onSubmit. When the form is valid, it is called with the form values.',
      codeArr: [
        {
          header: 'State',
          code: `const [submitted, setSubmitted] = useState<FormValues | null>(null);`,
        },
        {
          header: 'TSX',
          code: `<Form form={form} onSubmit={(values) => setSubmitted(values)} className="space-y-4">
  <Field.Text label="Username" name="username" testId="username" />
  <Field.Password label="Password" name="password" testId="password" />
  <Button testId="submit" type="submit">Submit Form</Button>
</Form>`,
        },
      ],
    },
    {
      key: 'validation',
      title: 'Form Validation',
      description:
        'Validate form values by defining a Yup schema and passing it to useForm with yupResolver.',
      howToUse:
        'Create a Yup object schema and pass yupResolver(schema) as the resolver. Validation errors are shown by the Field components; onSubmit does not run while the schema fails.',
      codeArr: [
        { header: 'Schema', code: SCHEMA_CODE },
        {
          header: 'TSX',
          code: `<Form form={form} onSubmit={save} className="space-y-4">
  <Field.Text label="Username" name="username" testId="username" />
  <Field.Password label="Password" name="password" testId="password" />
  <Button testId="submit" type="submit">Submit Form</Button>
</Form>`,
        },
      ],
    },
    {
      key: 'complete',
      title: 'Complete Example',
      description:
        'A complete form combining fields, Yup validation, form submission, and displaying the submitted values.',
      howToUse:
        'Define the schema, pass the resolver to useForm, add your Field components with matching names, and handle the submitted values in onSubmit.',
      codeArr: [
        { header: 'Schema', code: SCHEMA_CODE },
        {
          header: 'TSX',
          code: `<div className="space-y-4">
  <Form form={form} onSubmit={setSubmitted} className="space-y-4">
    <Field.Text label="Username" name="username" testId="username" />
    <Field.Password label="Password" name="password" testId="password" />
    <Button className="w-full" testId="submit" type="submit">Submit Form</Button>
  </Form>
  {submitted && <pre>{JSON.stringify(submitted, null, 2)}</pre>}
</div>`,
        },
      ],
    },
  ],
};
