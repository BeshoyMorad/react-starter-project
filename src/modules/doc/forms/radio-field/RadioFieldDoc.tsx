import { useState } from 'react';
import { Field } from '@/components';
import { CurrentValue } from '@/modules/doc/shared/CurrentValue';
import { ExamplesPage, type ExamplesPageContent } from '@/modules/doc/shared/ExamplesPage';

const CONTENT: ExamplesPageContent = {
  title: 'Radio',
  description: 'A radio input that allows users to select a single option from a set of choices.',
  importCode: `import { Field } from '@/components';`,
  importDescription: 'Import the Radio field from the shared component library.',
  examplesDescription: 'Explore the available radio values, value binding, and disabled state.',
  examples: [
    {
      key: 'basic',
      title: 'Basic',
      description: 'Use the Radio field to display a single radio option.',
      howToUse: 'Provide a label and a unique optionValue for the radio option.',
      code: `<Field.Radio testId="radio" label="Standalone Radio (Option A)" optionValue="a" />`,
    },
    {
      key: 'value',
      title: 'Values',
      description: 'Use the optionValue prop to identify each radio option.',
      howToUse:
        'Give each radio option a unique optionValue. When several radios share the same value, the selected value identifies the active option.',
      code: `<Field.Radio testId="a" label="Option A" optionValue="a" />
<Field.Radio testId="b" label="Option B" optionValue="b" />
<Field.Radio testId="c" label="Option C" optionValue="c" />`,
    },
    {
      key: 'controlled',
      title: 'Controlled value',
      description: 'Use value and onValueChange to control which radio option is selected.',
      howToUse:
        'Give every radio the same value and onValueChange, and a different optionValue. For a list of options, Field.RadioGroup is shorter.',
      code: `const [selected, setSelected] = useState<string | undefined>('a');

<Field.Radio testId="a" label="Option A" optionValue="a" value={selected} onValueChange={setSelected} />
<Field.Radio testId="b" label="Option B" optionValue="b" value={selected} onValueChange={setSelected} />
<Field.Radio testId="c" label="Option C" optionValue="c" value={selected} onValueChange={setSelected} />`,
    },
    {
      key: 'disabled',
      title: 'Disabled',
      description: 'Disable a radio option when it should not be selectable.',
      howToUse: 'Set disabled to true to prevent the user from selecting the radio option.',
      code: `<Field.Radio testId="available" label="Available Option" optionValue="available" />
<Field.Radio testId="disabled" disabled label="Disabled Option" optionValue="disabled" />`,
    },
  ],
};

const OPTIONS = [
  ['a', 'Option A'],
  ['b', 'Option B'],
  ['c', 'Option C'],
] as const;

export default function RadioFieldDoc() {
  const [selected, setSelected] = useState<string | undefined>('a');

  return (
    <ExamplesPage
      content={CONTENT}
      previews={{
        basic: (
          <Field.Radio
            testId="direct-radio-standalone"
            label="Standalone Radio (Option A)"
            optionValue="a"
          />
        ),
        value: (
          <div className="space-y-3">
            {OPTIONS.map(([value, label]) => (
              <Field.Radio
                key={value}
                testId={`radio-option-${value}`}
                label={label}
                optionValue={value}
              />
            ))}
          </div>
        ),
        controlled: (
          <div className="w-full space-y-4">
            <div className="space-y-3">
              {OPTIONS.map(([value, label]) => (
                <Field.Radio
                  key={value}
                  testId={`radio-controlled-${value}`}
                  label={label}
                  optionValue={value}
                  value={selected}
                  onValueChange={setSelected}
                />
              ))}
            </div>
            <CurrentValue value={selected} />
          </div>
        ),
        disabled: (
          <div className="space-y-3">
            <Field.Radio
              testId="radio-available"
              label="Available Option"
              optionValue="available"
            />
            <Field.Radio
              testId="radio-disabled"
              disabled
              label="Disabled Option"
              optionValue="disabled"
            />
          </div>
        ),
      }}
    />
  );
}
