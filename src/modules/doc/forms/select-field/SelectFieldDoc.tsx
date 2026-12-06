import { useState } from 'react';
import * as yup from 'yup';
import { Field } from '@/components';
import { CurrentValue } from '@/modules/doc/shared/CurrentValue';
import { ExamplesPage, type ExamplesPageContent } from '@/modules/doc/shared/ExamplesPage';
import { FormDemo } from '@/modules/doc/shared/FormDemo';

interface Country extends Record<string, unknown> {
  label: string;
  value: string;
}

const countries: Country[] = [
  { label: 'Egypt', value: 'eg' },
  { label: 'United States', value: 'us' },
  { label: 'United Kingdom', value: 'uk' },
  { label: 'Canada', value: 'ca' },
];

const FLAGS: Record<string, string> = { eg: '🇪🇬', us: '🇺🇸', uk: '🇬🇧', ca: '🇨🇦' };

const COUNTRIES_CODE = `const countries = [
  { label: 'Egypt', value: 'eg' },
  { label: 'United States', value: 'us' },
  { label: 'United Kingdom', value: 'uk' },
  { label: 'Canada', value: 'ca' },
];`;

const CONTENT: ExamplesPageContent = {
  title: 'Select',
  description:
    'A flexible select component for choosing one or multiple options. It supports searching, clearing, custom value rendering, controlled values, and form validation.',
  importCode: `import { Field } from '@/components';`,
  importDescription: 'Import the Select component from the shared Field components.',
  examplesDescription: 'Explore the different ways to use the Select component.',
  examples: [
    {
      key: 'basic',
      title: 'Basic',
      description:
        'Use Select with an options array and specify which properties represent the label and value.',
      howToUse:
        'Pass your options through the options prop, then use optionLabel and optionValue to define the displayed label and selected value.',
      codeArr: [
        { header: 'Options', code: COUNTRIES_CODE },
        {
          header: 'TSX',
          code: `<Field.Select
  testId="country"
  options={countries}
  optionLabel="label"
  optionValue="value"
  placeholder="Select a country..."
/>`,
        },
      ],
    },
    {
      key: 'searchable',
      title: 'Searchable & Clearable',
      description:
        'Enable searching to allow users to quickly find an option and showClear to allow them to remove the current selection.',
      howToUse:
        'Set searchable to enable the search input and showClear to display a clear action.',
      code: `<Field.Select
  testId="country"
  options={countries}
  optionLabel="label"
  optionValue="value"
  placeholder="Select a country..."
  searchPlaceholder="Search countries..."
  searchable
  showClear
/>`,
    },
    {
      key: 'multiple',
      title: 'Multiple Selection',
      description: 'Enable multiple selection when users need to choose more than one option.',
      howToUse:
        'Set multiple to true and bind the selected values as an array. Use maxSelectedLabels to control how many selected labels are displayed.',
      code: `const [selected, setSelected] = useState<string[]>([]);

<Field.Select
  testId="countries"
  multiple
  value={selected}
  onValueChange={setSelected}
  options={countries}
  optionLabel="label"
  optionValue="value"
  placeholder="Select countries..."
  maxSelectedLabels={2}
  showClear
/>`,
    },
    {
      key: 'customValue',
      title: 'Custom Value',
      description: 'Customize how the selected option is displayed using the renderValue prop.',
      howToUse:
        'renderValue receives the selected option and its label, and returns what is shown in the field.',
      code: `<Field.Select
  testId="country"
  options={countries}
  optionLabel="label"
  optionValue="value"
  showClear
  searchable
  renderValue={({ label, selectedOption }) => (
    <span className="flex items-center gap-2">
      <span>{flags[String(selectedOption?.value)]}</span>
      <span>{label}</span>
    </span>
  )}
/>`,
    },
    {
      key: 'controlled',
      title: 'Controlled value',
      description: 'Use value and onValueChange to control and react to the selected value.',
      howToUse:
        'For single selection the value is a single value, while multiple selection returns an array of values.',
      code: `const [value, setValue] = useState<string>();

<Field.Select
  testId="country"
  value={value}
  onValueChange={setValue}
  options={countries}
  optionLabel="label"
  optionValue="value"
/>`,
    },
    {
      key: 'form',
      title: 'Form Integration',
      description:
        'Select can be integrated with the form validation system by providing a name prop.',
      howToUse:
        'Pass name inside a Form to bind the field. You can also provide label and description for the field.',
      code: `<Field.Select
  name="country"
  testId="country"
  label="Country"
  description="Select your country"
  options={countries}
  optionLabel="label"
  optionValue="value"
/>`,
    },
  ],
};

const SCHEMA = yup.object({ country: yup.string().required().label('Country') });
const base = { options: countries, optionLabel: 'label', optionValue: 'value' } as const;

export default function SelectFieldDoc() {
  const [multi, setMulti] = useState<string[]>([]);
  const [value, setValue] = useState<string | undefined>();

  return (
    <ExamplesPage
      content={CONTENT}
      previews={{
        basic: (
          <Field.Select<Country, string>
            {...base}
            testId="select-basic"
            placeholder="Select a country..."
          />
        ),
        searchable: (
          <Field.Select<Country, string>
            {...base}
            testId="select-searchable"
            placeholder="Select a country..."
            searchPlaceholder="Search countries..."
            searchable
            showClear
          />
        ),
        multiple: (
          <Field.Select<Country, string>
            {...base}
            testId="select-multiple"
            multiple
            value={multi}
            onValueChange={setMulti}
            placeholder="Select countries..."
            maxSelectedLabels={2}
            showClear
          />
        ),
        customValue: (
          <Field.Select<Country, string>
            {...base}
            testId="select-custom-value"
            placeholder="Select a country..."
            showClear
            searchable
            renderValue={({ label, selectedOption }) => (
              <span className="flex items-center gap-2">
                <span>{FLAGS[String(selectedOption?.value)]}</span>
                <span>{label}</span>
              </span>
            )}
          />
        ),
        controlled: (
          <div className="w-full space-y-4">
            <Field.Select<Country, string>
              {...base}
              testId="select-controlled"
              value={value}
              onValueChange={setValue}
              placeholder="Select a country..."
            />
            <CurrentValue value={value} empty="No selection" />
          </div>
        ),
        form: (
          <FormDemo testId="select-form" schema={SCHEMA} defaultValues={{ country: undefined }}>
            <Field.Select<Country, string>
              {...base}
              name="country"
              testId="select-form-country"
              label="Country"
              description="Select your country"
              placeholder="Select a country..."
            />
          </FormDemo>
        ),
      }}
    />
  );
}
