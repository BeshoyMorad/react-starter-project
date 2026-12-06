import { useState } from 'react';
import { Field } from '@/components';
import { CurrentValue } from '@/modules/doc/shared/CurrentValue';
import { ExamplesPage, type ExamplesPageContent } from '@/modules/doc/shared/ExamplesPage';

const CONTENT: ExamplesPageContent = {
  title: 'Text Area',
  description: 'A text area field for collecting multi-line user input.',
  importCode: `import { Field } from '@/components';`,
  importDescription: 'Import the Textarea field from the shared components library.',
  examplesDescription: 'Common usage examples of the Textarea field.',
  examples: [
    {
      key: 'basic',
      title: 'Basic',
      description: 'A basic text area field.',
      howToUse: 'Use the Textarea field with a placeholder to collect multi-line text input.',
      code: `<Field.Textarea testId="notes" placeholder="Write something..." />`,
    },
    {
      key: 'label',
      title: 'With Label',
      description: 'Add a label to describe the purpose of the text area.',
      howToUse: 'Use the label prop to display a label above the text area.',
      code: `<Field.Textarea
  testId="description"
  label="Label"
  placeholder="Enter a description..."
/>`,
    },
    {
      key: 'description',
      title: 'With Description',
      description: 'Add supporting text to provide additional information about the field.',
      howToUse: 'Use the description prop to display supporting text below the field.',
      code: `<Field.Textarea
  testId="bio"
  label="Bio"
  description="Tell us a little about yourself."
  placeholder="Write your bio..."
/>`,
    },
    {
      key: 'controlled',
      title: 'Controlled value',
      description: 'Bind the Textarea field value to state.',
      howToUse:
        'Pass value and onValueChange to read or change the value from your component. Inside a Form, bind by name instead.',
      code: `const [text, setText] = useState('');

<Field.Textarea
  testId="notes"
  value={text}
  onValueChange={setText}
  placeholder="Type something..."
/>
<p>Current value: {text || 'Empty'}</p>`,
    },
  ],
};

export default function TextAreaFieldDoc() {
  const [text, setText] = useState('');

  return (
    <ExamplesPage
      content={CONTENT}
      previews={{
        basic: (
          <div className="w-full">
            <Field.Textarea testId="textarea-basic" placeholder="Write something..." />
          </div>
        ),
        label: (
          <div className="w-full">
            <Field.Textarea
              testId="textarea-label"
              label="Label"
              placeholder="Enter a description..."
            />
          </div>
        ),
        description: (
          <div className="w-full">
            <Field.Textarea
              testId="textarea-description"
              label="Bio"
              description="Tell us a little about yourself."
              placeholder="Write your bio..."
            />
          </div>
        ),
        controlled: (
          <div className="w-full space-y-4">
            <Field.Textarea
              testId="textarea-controlled"
              value={text}
              onValueChange={(value) => setText(String(value ?? ''))}
              placeholder="Type something..."
            />
            <CurrentValue value={text} />
          </div>
        ),
      }}
    />
  );
}
