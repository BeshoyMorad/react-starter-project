import { useState } from 'react';
import * as yup from 'yup';
import { Field } from '@/components';
import { formatDate } from '@/utils/format';
import { CurrentValue } from '@/modules/doc/shared/CurrentValue';
import { ExamplesPage, type ExamplesPageContent } from '@/modules/doc/shared/ExamplesPage';
import { FormDemo } from '@/modules/doc/shared/FormDemo';

const CONTENT: ExamplesPageContent = {
  title: 'Date Picker',
  description: 'A date input that allows users to select a date from an interactive calendar.',
  importCode: `import { Field } from '@/components';`,
  importDescription: 'Import the DatePicker field from the shared component library.',
  examplesDescription:
    'Explore the available date formatting, date constraints, disabled state, value binding, and form integration.',
  examples: [
    {
      key: 'basic',
      title: 'Basic',
      description: 'Use the DatePicker field to allow users to select a date.',
      howToUse: 'Provide an optional placeholder to guide the user before a date is selected.',
      code: `<Field.DatePicker testId="birth-date" placeholder="Pick a birth date..." />`,
    },
    {
      key: 'dateFormat',
      title: 'Date Format',
      description: 'Customize how the selected date is displayed using the dateFormat prop.',
      howToUse: 'Pass a dayjs format string to dateFormat to control the displayed date format.',
      code: `<Field.DatePicker testId="default" placeholder="Pick a date..." />
<Field.DatePicker testId="custom" dateFormat="DD/MM/YYYY" placeholder="DD/MM/YYYY" />`,
    },
    {
      key: 'minMaxDate',
      title: 'Minimum & Maximum Date',
      description:
        'Restrict the dates that users can select by providing minimum and maximum dates.',
      howToUse:
        'Use minDate to prevent dates before a specific date from being selected, or maxDate to prevent dates after a specific date.',
      code: `<Field.DatePicker testId="future" minDate={new Date()} placeholder="Select a future date..." />
<Field.DatePicker testId="past" maxDate={new Date()} placeholder="Select a past date..." />`,
    },
    {
      key: 'disabled',
      title: 'Disabled',
      description: 'Disable the DatePicker when the date should not be editable.',
      howToUse:
        'Set disabled to true to prevent the user from opening or interacting with the date picker.',
      code: `<Field.DatePicker testId="date" disabled placeholder="Date picker disabled" />`,
    },
    {
      key: 'controlled',
      title: 'Controlled value',
      description: 'Use value and onValueChange to control the selected date and react to changes.',
      howToUse:
        'Hold a Date or null in state. The field also accepts a date string from the backend (YYYY-MM-DD or ISO) as value.',
      code: `const [birthDate, setBirthDate] = useState<Date | null>(null);

<Field.DatePicker
  testId="birth-date"
  value={birthDate}
  onValueChange={(value) => setBirthDate(value instanceof Date ? value : null)}
  placeholder="Pick a birth date..."
/>`,
    },
    {
      key: 'form',
      title: 'Form Integration',
      description: 'The DatePicker binds to a form by name.',
      howToUse: 'Provide a name inside a Form, with a label and description for the field.',
      code: `<Field.DatePicker
  name="birthDate"
  testId="birth-date"
  label="Birth Date"
  description="Select your date of birth."
  placeholder="Pick a birth date..."
/>`,
    },
  ],
};

const SCHEMA = yup.object({ birthDate: yup.date().required().label('Birth date') });

export default function DatePickerFieldDoc() {
  const [date, setDate] = useState<Date | null>(null);
  // Built once per render of the page; the picker only needs a stable reference for the day.
  const today = new Date();

  return (
    <ExamplesPage
      content={CONTENT}
      previews={{
        basic: <Field.DatePicker testId="direct-date-picker" placeholder="Pick a birth date..." />,
        dateFormat: (
          <div className="w-full space-y-4">
            <Field.DatePicker testId="date-picker-default" placeholder="Pick a date..." />
            <Field.DatePicker
              testId="date-picker-custom"
              dateFormat="DD/MM/YYYY"
              placeholder="DD/MM/YYYY"
            />
          </div>
        ),
        minMaxDate: (
          <div className="w-full space-y-4">
            <Field.DatePicker
              testId="date-picker-min-date"
              minDate={today}
              placeholder="Select a future date..."
            />
            <Field.DatePicker
              testId="date-picker-max-date"
              maxDate={today}
              placeholder="Select a past date..."
            />
          </div>
        ),
        disabled: (
          <Field.DatePicker
            testId="date-picker-disabled"
            disabled
            placeholder="Date picker disabled"
          />
        ),
        controlled: (
          <div className="w-full space-y-4">
            <Field.DatePicker
              testId="date-picker-controlled"
              value={date}
              onValueChange={(value) => setDate(value instanceof Date ? value : null)}
              placeholder="Pick a birth date..."
            />
            <CurrentValue value={date && formatDate(date)} empty="No date selected" />
          </div>
        ),
        form: (
          <FormDemo testId="date-picker-form" schema={SCHEMA} defaultValues={{ birthDate: null }}>
            <Field.DatePicker
              name="birthDate"
              testId="date-picker-form-date"
              label="Birth Date"
              description="Select your date of birth."
              placeholder="Pick a birth date..."
            />
          </FormDemo>
        ),
      }}
    />
  );
}
