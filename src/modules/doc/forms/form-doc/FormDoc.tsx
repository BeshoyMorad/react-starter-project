import * as yup from 'yup';
import { Field } from '@/components';
import { ExamplesPage } from '@/modules/doc/shared/ExamplesPage';
import { FormDemo } from '@/modules/doc/shared/FormDemo';
import { FORM_DOC } from './form-doc';

const SCHEMA = yup.object({
  username: yup
    .string()
    .required('Username is required')
    .min(3, 'Username must be at least 3 characters'),
  password: yup
    .string()
    .required('Password is required')
    .min(6, 'Password must be at least 6 characters'),
});

const NO_RULES = yup.object({ username: yup.string(), password: yup.string() });
const defaults = { username: '', password: '' };

const fields = (prefix: string, placeholder: string) => (
  <>
    <Field.Text
      label="Username"
      name="username"
      testId={`${prefix}-username`}
      placeholder={placeholder}
    />
    <Field.Password
      label="Password"
      name="password"
      testId={`${prefix}-password`}
      placeholder="••••••••"
    />
  </>
);

export function FormDocBlock() {
  return (
    <ExamplesPage
      content={FORM_DOC}
      previews={{
        basic: (
          <FormDemo testId="basic-form" schema={NO_RULES} defaultValues={defaults}>
            {fields('basic-form', 'shadcn')}
          </FormDemo>
        ),
        submit: (
          <FormDemo
            testId="submit-form"
            schema={NO_RULES}
            defaultValues={defaults}
            submitLabel="Submit Form"
          >
            {fields('submit-form', 'Enter username...')}
          </FormDemo>
        ),
        validation: (
          <FormDemo
            testId="validation-form"
            schema={SCHEMA}
            defaultValues={defaults}
            submitLabel="Submit Form"
          >
            {fields('validation-form', 'Try entering less than 3 characters...')}
          </FormDemo>
        ),
        complete: (
          <FormDemo
            testId="complete-form"
            schema={SCHEMA}
            defaultValues={defaults}
            submitLabel="Submit Form"
          >
            {fields('complete-form', 'Enter username...')}
          </FormDemo>
        ),
      }}
    />
  );
}

export default FormDocBlock;
