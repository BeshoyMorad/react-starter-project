import { useState } from 'react';
import { Field } from '@/components';
import { ExamplesPage, type ExamplesPageContent } from '@/modules/doc/shared/ExamplesPage';

const CONTENT: ExamplesPageContent = {
  title: 'Checkbox',
  description:
    'A control that allows users to select or deselect an option. Use it for boolean choices and selections.',
  importCode: `import { Field } from '@/components';`,
  importDescription: 'Import the Checkbox field from the shared Field components.',
  examplesDescription: 'Explore the basic ways to use the Checkbox field component.',
  examples: [
    {
      key: 'basic',
      title: 'Basic',
      description: 'Use the Checkbox with a label for a simple selection control.',
      howToUse:
        'Use Field.Checkbox directly when you need a simple boolean checkbox without manually managing its state.',
      code: `<Field.Checkbox label="Default Checkbox" testId="checkbox" />`,
    },
    {
      key: 'sizes',
      title: 'Sizes',
      description: 'The Checkbox supports small, default, and large sizes.',
      howToUse:
        'Use the size prop to control the visual size of the Checkbox. The available sizes are small, default, and large.',
      code: `<Field.Checkbox size="small" label="Small Checkbox" testId="small" />
<Field.Checkbox label="Default Checkbox" testId="default" />
<Field.Checkbox size="large" label="Large Checkbox" testId="large" />`,
    },
    {
      key: 'shapes',
      title: 'Shapes',
      description: 'Choose between square and circle shapes for the Checkbox.',
      howToUse:
        'Use the shape prop to control the appearance of the Checkbox. The available shapes are square and circle.',
      code: `<Field.Checkbox shape="square" label="Square Checkbox" testId="square" />
<Field.Checkbox shape="circle" label="Circle Checkbox" testId="circle" />`,
    },
    {
      key: 'controlled',
      title: 'Controlled value',
      description:
        'Use value and onValueChange when you need to read and control the Checkbox state.',
      howToUse:
        'Hold a boolean in state to keep the Checkbox synchronized with your component state. Inside a Form, bind by name instead.',
      code: `const [value, setValue] = useState(false);

<Field.Checkbox
  testId="checkbox"
  value={value}
  onValueChange={setValue}
  label="Accept terms"
/>
<p>Current value: {String(value)}</p>`,
    },
  ],
};

export default function CheckboxFieldDoc() {
  const [value, setValue] = useState(false);

  return (
    <ExamplesPage
      content={CONTENT}
      previews={{
        basic: <Field.Checkbox testId="checkbox-basic" label="Default Checkbox" />,
        sizes: (
          <div className="flex flex-col gap-5">
            <Field.Checkbox testId="checkbox-small" size="small" label="Small Checkbox" />
            <Field.Checkbox testId="checkbox-default" label="Default Checkbox" />
            <Field.Checkbox testId="checkbox-large" size="large" label="Large Checkbox" />
          </div>
        ),
        shapes: (
          <div className="flex flex-col gap-5">
            <Field.Checkbox testId="checkbox-square" shape="square" label="Square Checkbox" />
            <Field.Checkbox testId="checkbox-circle" shape="circle" label="Circle Checkbox" />
          </div>
        ),
        controlled: (
          <div className="space-y-4">
            <Field.Checkbox
              testId="checkbox-controlled"
              value={value}
              onValueChange={setValue}
              label="Accept terms"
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
