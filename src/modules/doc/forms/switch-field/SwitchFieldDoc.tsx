import { useState } from 'react';
import { Field } from '@/components';
import { ExamplesPage, type ExamplesPageContent } from '@/modules/doc/shared/ExamplesPage';

const CONTENT: ExamplesPageContent = {
  title: 'Switch',
  description:
    'A toggle control that allows users to switch between two states. Use it for simple boolean settings and preferences.',
  importCode: `import { Field } from '@/components';`,
  importDescription: 'Import the Switch field from the shared Field components.',
  examplesDescription: 'Explore the basic ways to use the Switch field component.',
  examples: [
    {
      key: 'basic',
      title: 'Basic',
      description: 'Use the Switch with a label for a simple toggle control.',
      howToUse:
        'Use Field.Switch directly when you need a simple boolean toggle without manually managing its state.',
      code: `<Field.Switch label="Default Toggle Switch" testId="switch" />`,
    },
    {
      key: 'sizes',
      title: 'Sizes',
      description: 'The Switch supports small, default, and large sizes.',
      howToUse:
        'Use the size prop to control the visual size of the Switch. The available sizes are small, default, and large.',
      code: `<Field.Switch size="small" label="Small Switch" testId="small" />
<Field.Switch label="Default Switch" testId="default" />
<Field.Switch size="large" label="Large Switch" testId="large" />`,
    },
    {
      key: 'controlled',
      title: 'Controlled value',
      description:
        'Use value and onValueChange when you need to read and control the Switch state.',
      howToUse:
        'Hold a boolean in state to keep the Switch synchronized with your component state. Inside a Form, bind by name instead.',
      code: `const [value, setValue] = useState(false);

<Field.Switch
  testId="switch"
  value={value}
  onValueChange={setValue}
  label="Enable notifications"
/>
<p>Current value: {String(value)}</p>`,
    },
  ],
};

export default function SwitchFieldDoc() {
  const [value, setValue] = useState(false);

  return (
    <ExamplesPage
      content={CONTENT}
      previews={{
        basic: <Field.Switch testId="switch-basic" label="Default Toggle Switch" />,
        sizes: (
          <div className="flex flex-col gap-5">
            <Field.Switch testId="switch-small" size="small" label="Small Switch" />
            <Field.Switch testId="switch-default" label="Default Switch" />
            <Field.Switch testId="switch-large" size="large" label="Large Switch" />
          </div>
        ),
        controlled: (
          <div className="space-y-4">
            <Field.Switch
              testId="switch-controlled"
              value={value}
              onValueChange={setValue}
              label="Enable notifications"
            />
            <div className="rounded-md border p-3 text-sm">
              <span className="text-text-secondary">Current value:</span>
              <span className="text-text-primary ms-2 font-medium">{String(value)}</span>
            </div>
          </div>
        ),
      }}
    />
  );
}
