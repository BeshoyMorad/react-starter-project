import { useState } from 'react';
import { Field } from '@/components';
import { CurrentValue } from '@/modules/doc/shared/CurrentValue';
import { ExamplesPage, type ExamplesPageContent } from '@/modules/doc/shared/ExamplesPage';

const genders = [
  { label: 'Male', value: 'male' },
  { label: 'Female', value: 'female' },
  { label: 'Other', value: 'other' },
];

const CONTENT: ExamplesPageContent = {
  title: 'Radio Group',
  description:
    'A group of radio buttons that allows users to select one option from a list of choices.',
  importCode: `import { Field } from '@/components';`,
  importDescription: 'Import the RadioGroup field from the components library.',
  examplesDescription: 'Different ways to configure and use the RadioGroup field.',
  examples: [
    {
      key: 'basic',
      title: 'Basic',
      description: 'A basic radio group using an array of options.',
      howToUse:
        'Pass an array of options to the options prop. Each option contains a label and value.',
      codeArr: [
        {
          header: 'Options',
          code: `const genders = [
  { label: 'Male', value: 'male' },
  { label: 'Female', value: 'female' },
  { label: 'Other', value: 'other' },
];`,
        },
        { header: 'TSX', code: `<Field.RadioGroup testId="gender" options={genders} />` },
      ],
    },
    {
      key: 'horizontal',
      title: 'Horizontal',
      description: 'Display radio options horizontally instead of vertically.',
      howToUse: 'Set the layout prop to horizontal to display the options in a row.',
      code: `<Field.RadioGroup testId="gender" options={genders} layout="horizontal" />`,
    },
    {
      key: 'sizes',
      title: 'Sizes',
      description: 'Radio groups are available in small, default, and large sizes.',
      howToUse: 'Use the size prop to control the size of the radio buttons.',
      code: `<Field.RadioGroup testId="small" options={genders} size="small" />
<Field.RadioGroup testId="default" options={genders} size="default" />
<Field.RadioGroup testId="large" options={genders} size="large" />`,
    },
    {
      key: 'disabled',
      title: 'Disabled',
      description: 'Disable the entire radio group to prevent user interaction.',
      howToUse: 'Set the disabled prop to true to disable all radio options.',
      code: `<Field.RadioGroup testId="gender" options={genders} disabled />`,
    },
    {
      key: 'defaultValue',
      title: 'Default Value',
      description: 'Set an initial selected option without holding the value yourself.',
      howToUse: 'Use defaultValue with the value of the option that should be selected initially.',
      code: `<Field.RadioGroup testId="gender" defaultValue="male" options={genders} />`,
    },
    {
      key: 'controlled',
      title: 'Controlled value',
      description: 'Bind the selected radio option to state.',
      howToUse: 'Use value and onValueChange to keep the selected option synchronized with state.',
      code: `const [gender, setGender] = useState<string | undefined>();

<Field.RadioGroup
  testId="gender"
  value={gender}
  onValueChange={setGender}
  options={genders}
  layout="horizontal"
/>`,
    },
  ],
};

export default function RadioGroupDoc() {
  const [gender, setGender] = useState<string | undefined>();

  return (
    <ExamplesPage
      content={CONTENT}
      previews={{
        basic: <Field.RadioGroup testId="direct-radio-group" options={genders} />,
        horizontal: (
          <Field.RadioGroup testId="radio-group-horizontal" options={genders} layout="horizontal" />
        ),
        sizes: (
          <div className="space-y-5">
            <Field.RadioGroup testId="radio-group-small" options={genders} size="small" />
            <Field.RadioGroup testId="radio-group-default" options={genders} size="default" />
            <Field.RadioGroup testId="radio-group-large" options={genders} size="large" />
          </div>
        ),
        disabled: <Field.RadioGroup testId="radio-group-disabled" options={genders} disabled />,
        defaultValue: (
          <Field.RadioGroup
            testId="radio-group-default-value"
            defaultValue="male"
            options={genders}
          />
        ),
        controlled: (
          <div className="w-full space-y-4">
            <Field.RadioGroup
              testId="radio-group-controlled"
              value={gender}
              onValueChange={setGender}
              options={genders}
              layout="horizontal"
            />
            <CurrentValue value={gender} empty="No option selected" />
          </div>
        ),
      }}
    />
  );
}
