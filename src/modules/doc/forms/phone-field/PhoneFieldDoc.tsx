import { useState } from 'react';
import { Field } from '@/components';
import { CurrentValue } from '@/modules/doc/shared/CurrentValue';
import { ExamplesPage, type ExamplesPageContent } from '@/modules/doc/shared/ExamplesPage';

const CONTENT: ExamplesPageContent = {
  title: 'Phone Input',
  description:
    'A phone number input component with country selection, formatting, validation support, and controlled values.',
  importCode: `import { Field } from '@/components';`,
  importDescription: 'Import the Phone field from the components library.',
  examplesDescription: 'Different ways to use the Phone field in your application.',
  examples: [
    {
      key: 'basic',
      title: 'Basic',
      description: 'A basic phone input with the default country configuration.',
      howToUse:
        'Use Field.Phone with a placeholder and testId. The component provides country selection and phone number formatting.',
      code: `<Field.Phone testId="phone" placeholder="12 345 6789" />`,
    },
    {
      key: 'defaultCountry',
      title: 'Default Country',
      description: 'Set the initial country using the defaultCountry prop.',
      howToUse:
        'Pass an ISO 3166-1 alpha-2 country code to defaultCountry. For example, EG sets Egypt as the default country.',
      code: `<Field.Phone testId="phone" defaultCountry="EG" placeholder="10 1234 5678" />`,
    },
    {
      key: 'controlled',
      title: 'Controlled value',
      description: 'Bind the phone number value to state.',
      howToUse:
        'Use value and onValueChange to keep the phone number synchronized with your component state. The value is the full number in E.164 form (+201012345678).',
      code: `const [phone, setPhone] = useState('');

<Field.Phone
  testId="phone"
  value={phone}
  onValueChange={setPhone}
  defaultCountry="EG"
  placeholder="10 1234 5678"
  showClear
/>`,
    },
  ],
};

export default function PhoneFieldDoc() {
  const [phone, setPhone] = useState('');

  return (
    <ExamplesPage
      content={CONTENT}
      previews={{
        basic: <Field.Phone testId="direct-phone-input" placeholder="12 345 6789" />,
        defaultCountry: (
          <Field.Phone
            testId="direct-phone-input-eg"
            defaultCountry="EG"
            placeholder="10 1234 5678"
          />
        ),
        controlled: (
          <div className="w-full space-y-4">
            <Field.Phone
              testId="phone-controlled"
              value={phone}
              onValueChange={setPhone}
              defaultCountry="EG"
              placeholder="10 1234 5678"
              showClear
            />
            <CurrentValue value={phone} empty="No phone number" />
          </div>
        ),
      }}
    />
  );
}
