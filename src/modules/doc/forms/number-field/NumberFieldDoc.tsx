import { useState } from 'react';
import { Field } from '@/components';
import { CurrentValue } from '@/modules/doc/shared/CurrentValue';
import { ExamplesPage, type ExamplesPageContent } from '@/modules/doc/shared/ExamplesPage';

const CONTENT: ExamplesPageContent = {
  title: 'Number Input',
  description:
    'A number input field for collecting numeric values with optional steppers and custom increments.',
  importCode: `import { Field } from '@/components';`,
  importDescription: 'Import the Number field from the shared components library.',
  examplesDescription: 'Common usage examples of the Number field.',
  examples: [
    {
      key: 'basic',
      title: 'Basic',
      description: 'Use the Number field to collect a numeric value from the user.',
      howToUse: 'Render the Number field with a placeholder to provide a basic numeric input.',
      code: `<Field.Number testId="age" placeholder="Enter age..." />`,
    },
    {
      key: 'icon',
      title: 'With Icon',
      description: 'Add an icon to visually indicate the type or purpose of the numeric input.',
      howToUse: 'Use the icon and iconPosition props to display an icon inside the Number field.',
      code: `<Field.Number
  testId="age"
  placeholder="Enter age..."
  icon="hugeicons--user"
  iconPosition="left"
/>`,
    },
    {
      key: 'noSteppers',
      title: 'Hide Steppers',
      description: 'Hide the increment and decrement controls when they are not needed.',
      howToUse:
        'Set hideSteppers to remove the stepper controls while keeping the numeric input behavior.',
      code: `<Field.Number testId="amount" placeholder="Steppers hidden..." hideSteppers step={0.001} />`,
    },
    {
      key: 'controlled',
      title: 'Controlled value',
      description: 'Bind the Number field to state.',
      howToUse:
        'Pass value and onValueChange to keep the Number field value synchronized with a number (or undefined when empty).',
      code: `const [age, setAge] = useState<number | undefined>();

<Field.Number
  testId="age"
  value={age}
  onValueChange={setAge}
  placeholder="Enter age..."
/>`,
    },
    {
      key: 'step',
      title: 'Custom Step',
      description: 'Control the amount by which the numeric value changes using the step prop.',
      howToUse:
        'Use the step prop to define the increment and decrement amount for the Number field.',
      code: `<Field.Number testId="decimal" placeholder="Enter decimal value..." step={0.001} />`,
    },
  ],
};

export default function NumberFieldDoc() {
  const [age, setAge] = useState<number | undefined>();

  return (
    <ExamplesPage
      content={CONTENT}
      previews={{
        basic: <Field.Number testId="number-basic" placeholder="Enter age..." />,
        icon: (
          <Field.Number
            testId="number-icon"
            placeholder="Enter age..."
            icon="hugeicons--user"
            iconPosition="left"
          />
        ),
        noSteppers: (
          <Field.Number
            testId="number-no-steppers"
            placeholder="Steppers hidden..."
            hideSteppers
            step={0.001}
          />
        ),
        controlled: (
          <div className="w-full space-y-4">
            <Field.Number
              testId="number-controlled"
              value={age}
              onValueChange={setAge}
              placeholder="Enter age..."
            />
            <CurrentValue value={age} />
          </div>
        ),
        step: (
          <Field.Number testId="number-step" placeholder="Enter decimal value..." step={0.001} />
        ),
      }}
    />
  );
}
