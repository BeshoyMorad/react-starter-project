import { useState } from 'react';
import { Field } from '@/components';
import { CurrentValue } from '@/modules/doc/shared/CurrentValue';
import { ExamplesPage, type ExamplesPageContent } from '@/modules/doc/shared/ExamplesPage';

const CONTENT: ExamplesPageContent = {
  title: 'Text Input',
  description: 'A text input field for collecting single-line user input.',
  importCode: `import { Field } from '@/components';`,
  importDescription: 'Import the Text field from the shared components library.',
  examplesDescription: 'Common usage examples of the Text field.',
  examples: [
    {
      key: 'basic',
      title: 'Basic',
      description: 'A basic text input field.',
      howToUse: 'Use the Text field with a placeholder to collect text input.',
      code: `<Field.Text testId="name" placeholder="Enter your name..." />`,
    },
    {
      key: 'icon',
      title: 'With Icon',
      description: 'Add an icon to the left or right side of the input.',
      howToUse: 'Use the icon and iconPosition props to add an icon to the input.',
      code: `<Field.Text
  testId="search"
  placeholder="Search..."
  icon="hugeicons--search-01"
  iconPosition="left"
/>`,
    },
    {
      key: 'loading',
      title: 'Loading',
      description: 'Display a loading state while data is being processed.',
      howToUse: 'Set the loading prop to display the loading state.',
      code: `<Field.Text testId="data" placeholder="Loading data..." loading iconPosition="right" />`,
    },
    {
      key: 'controlled',
      title: 'Controlled value',
      description: 'Bind the Text field value to state.',
      howToUse:
        'Pass value and onValueChange to read or change the value from your component. Inside a Form, bind by name instead.',
      code: `const [text, setText] = useState('');

<Field.Text
  testId="text"
  value={text}
  onValueChange={(value) => setText(String(value ?? ''))}
  placeholder="Type something..."
/>`,
    },
  ],
};

export default function TextFieldDoc() {
  const [text, setText] = useState('');

  return (
    <ExamplesPage
      content={CONTENT}
      previews={{
        basic: <Field.Text testId="text-basic" placeholder="Enter your name..." />,
        icon: (
          <div className="w-full space-y-4">
            <Field.Text
              testId="text-icon-left"
              placeholder="Search..."
              icon="hugeicons--search-01"
              iconPosition="left"
            />
            <Field.Text
              testId="text-icon-right"
              placeholder="Search..."
              icon="hugeicons--search-01"
              iconPosition="right"
            />
          </div>
        ),
        loading: (
          <Field.Text
            testId="text-loading"
            placeholder="Loading data..."
            loading
            iconPosition="right"
          />
        ),
        controlled: (
          <div className="w-full space-y-4">
            <Field.Text
              testId="text-controlled"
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
