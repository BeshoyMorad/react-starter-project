import { useState } from 'react';
import * as yup from 'yup';
import { Field } from '@/components';
import { CurrentValue } from '@/modules/doc/shared/CurrentValue';
import { ExamplesPage, type ExamplesPageContent } from '@/modules/doc/shared/ExamplesPage';
import { FormDemo } from '@/modules/doc/shared/FormDemo';

const CONTENT: ExamplesPageContent = {
  title: 'OTP',
  description:
    'A one-time password input designed for entering verification codes as a sequence of individual characters.',
  importCode: `import { Field } from '@/components';`,
  importDescription: 'Import the Otp field from the shared component library.',
  examplesDescription:
    'Explore the available OTP length, input restrictions, states, value binding, and form integration.',
  examples: [
    {
      key: 'basic',
      title: 'Basic',
      description: 'Use the Otp field to collect a one-time password or verification code.',
      howToUse:
        'Set the length prop to define the number of input slots displayed by the component.',
      code: `<Field.Otp testId="otp" length={6} />`,
    },
    {
      key: 'length',
      title: 'Length',
      description: 'Control the number of OTP input slots using the length prop.',
      howToUse:
        'Pass the desired number of characters to the length prop. The default length is 6.',
      code: `<Field.Otp testId="four" length={4} />
<Field.Otp testId="six" length={6} />
<Field.Otp testId="eight" length={8} />`,
    },
    {
      key: 'integerOnly',
      title: 'Integer Only',
      description:
        'Restrict the OTP input to integer characters when the verification code contains numbers only.',
      howToUse: 'Set integerOnly to true to allow only numeric characters in the OTP input.',
      code: `<Field.Otp testId="otp" length={6} integerOnly />`,
    },
    {
      key: 'controlled',
      title: 'Controlled value',
      description:
        'Use value and onValueChange to control the OTP value and react to changes as the user enters the code.',
      howToUse:
        'Hold a string in state. The value contains the characters entered across all OTP slots.',
      code: `const [code, setCode] = useState('');

<Field.Otp testId="otp" value={code} onValueChange={setCode} length={6} integerOnly />`,
    },
    {
      key: 'disabled',
      title: 'Disabled',
      description: 'Disable the OTP input when the verification code should not be editable.',
      howToUse: 'Set disabled to true to prevent the user from interacting with the OTP input.',
      code: `<Field.Otp testId="otp" length={6} disabled />`,
    },
    {
      key: 'form',
      title: 'Form Integration',
      description: 'The Otp field binds to a form by name.',
      howToUse: 'Provide a name inside a Form, with a label and description for the field.',
      code: `<Field.Otp
  name="otp"
  testId="otp"
  label="Verification Code"
  description="Enter the 6-digit verification code."
  length={6}
  integerOnly
/>`,
    },
  ],
};

const SCHEMA = yup.object({ otp: yup.string().length(6).required().label('Code') });

export default function OtpFieldDoc() {
  const [code, setCode] = useState('');

  return (
    <ExamplesPage
      content={CONTENT}
      previews={{
        basic: <Field.Otp testId="direct-otp" length={6} />,
        length: (
          <div className="space-y-4">
            <Field.Otp testId="otp-four" length={4} />
            <Field.Otp testId="otp-six" length={6} />
            <Field.Otp testId="otp-eight" length={8} />
          </div>
        ),
        integerOnly: <Field.Otp testId="otp-integer-only" length={6} integerOnly />,
        controlled: (
          <div className="w-full space-y-4">
            <Field.Otp
              testId="otp-controlled"
              value={code}
              onValueChange={setCode}
              length={6}
              integerOnly
            />
            <CurrentValue value={code} />
          </div>
        ),
        disabled: <Field.Otp testId="otp-disabled" length={6} disabled />,
        form: (
          <FormDemo testId="otp-form" schema={SCHEMA} defaultValues={{ otp: '' }}>
            <Field.Otp
              name="otp"
              testId="otp-form-code"
              label="Verification Code"
              description="Enter the 6-digit verification code."
              length={6}
              integerOnly
            />
          </FormDemo>
        ),
      }}
    />
  );
}
