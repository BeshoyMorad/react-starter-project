import { useState } from 'react';
import { Field } from '@/components';
import { CurrentValue } from '@/modules/doc/shared/CurrentValue';
import { ExamplesPage, type ExamplesPageContent } from '@/modules/doc/shared/ExamplesPage';

const CONTENT: ExamplesPageContent = {
  title: 'Password Input',
  description: 'A password input field for securely collecting password values.',
  importCode: `import { Field } from '@/components';`,
  importDescription: 'Import the Password field from the shared components library.',
  examplesDescription: 'Common usage examples of the Password field.',
  examples: [
    {
      key: 'basic',
      title: 'Basic',
      description: 'Use the Password field to collect a password from the user.',
      howToUse: 'Render the Password field with a placeholder to provide a basic password input.',
      code: `<Field.Password testId="password-basic" placeholder="Enter password..." />`,
    },
    {
      key: 'loading',
      title: 'Loading',
      description: 'Display the Password field in a loading state while data is being processed.',
      howToUse: 'Set the loading prop to display the loading state of the Password field.',
      code: `<Field.Password testId="password-loading" placeholder="Loading..." loading />`,
    },
    {
      key: 'controlled',
      title: 'Controlled value',
      description: 'Bind the Password field to state.',
      howToUse:
        'Pass value and onValueChange to keep the Password field value synchronized with state.',
      code: `const [password, setPassword] = useState('');

<Field.Password
  testId="password"
  value={password}
  onValueChange={(value) => setPassword(String(value ?? ''))}
  placeholder="Enter password..."
/>`,
    },
  ],
};

export default function PasswordFieldDoc() {
  const [password, setPassword] = useState('');

  return (
    <ExamplesPage
      content={CONTENT}
      previews={{
        basic: <Field.Password testId="password-basic" placeholder="Enter password..." />,
        loading: <Field.Password testId="password-loading" placeholder="Loading..." loading />,
        controlled: (
          <div className="w-full space-y-4">
            <Field.Password
              testId="password-controlled"
              value={password}
              onValueChange={(value) => setPassword(String(value ?? ''))}
              placeholder="Enter password..."
            />
            <CurrentValue value={password} />
          </div>
        ),
      }}
    />
  );
}
