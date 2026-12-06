import { useState } from 'react';
import * as yup from 'yup';
import { Field } from '@/components';
import { CurrentValue } from '@/modules/doc/shared/CurrentValue';
import { ExamplesPage, type ExamplesPageContent } from '@/modules/doc/shared/ExamplesPage';
import { FormDemo } from '@/modules/doc/shared/FormDemo';

const roles = [
  { label: 'Admin', value: 'admin' },
  { label: 'Editor', value: 'editor' },
  { label: 'Viewer', value: 'viewer' },
];

const disabledRoles = [
  { label: 'Available Option', value: 'available' },
  { label: 'Disabled Option', value: 'disabled', disabled: true },
];

const OPTIONS_CODE = `const roles = [
  { label: 'Admin', value: 'admin' },
  { label: 'Editor', value: 'editor' },
  { label: 'Viewer', value: 'viewer' },
];`;

const CONTENT: ExamplesPageContent = {
  title: 'Checkbox Group',
  description:
    'A group of checkbox inputs that allows users to select multiple values from a list of options.',
  importCode: `import { Field } from '@/components';`,
  importDescription: 'Import the CheckboxGroup field from the shared component library.',
  examplesDescription:
    'Explore the available CheckboxGroup options, layouts, sizes, shapes, states, and form integration.',
  examples: [
    {
      key: 'basic',
      title: 'Basic',
      description:
        'Use the options prop to provide the list of values that should be displayed in the checkbox group.',
      howToUse: 'Pass an array of options containing a label and value for each checkbox item.',
      codeArr: [
        { header: 'Options', code: OPTIONS_CODE },
        { header: 'TSX', code: `<Field.CheckboxGroup testId="roles" options={roles} />` },
      ],
    },
    {
      key: 'layout',
      title: 'Layout',
      description: 'Control how the checkbox items are arranged using the layout prop.',
      howToUse:
        'Use vertical for a stacked layout or horizontal to display the checkbox items in a row.',
      code: `<Field.CheckboxGroup testId="roles" options={roles} layout="horizontal" />`,
    },
    {
      key: 'sizes',
      title: 'Sizes',
      description: 'CheckboxGroup supports small, default, and large sizes.',
      howToUse:
        'Set the size prop to small, default, or large to control the size of all checkbox items in the group.',
      code: `<Field.CheckboxGroup testId="small" options={roles} size="small" />
<Field.CheckboxGroup testId="default" options={roles} size="default" />
<Field.CheckboxGroup testId="large" options={roles} size="large" />`,
    },
    {
      key: 'shapes',
      title: 'Shapes',
      description: 'Choose between square and circular checkbox shapes.',
      howToUse: 'Set the shape prop to square or circle to change the shape of all checkbox items.',
      code: `<Field.CheckboxGroup testId="square" options={roles} shape="square" />
<Field.CheckboxGroup testId="circle" options={roles} shape="circle" />`,
    },
    {
      key: 'disabled',
      title: 'Disabled',
      description: 'Disable the entire checkbox group or individual options.',
      howToUse:
        'Set disabled to true to disable the whole group, or set disabled to true on an individual option to disable only that checkbox.',
      codeArr: [
        {
          header: 'Options',
          code: `const roles = [
  { label: 'Available Option', value: 'available' },
  { label: 'Disabled Option', value: 'disabled', disabled: true },
];`,
        },
        { header: 'TSX', code: `<Field.CheckboxGroup testId="roles" options={roles} />` },
      ],
    },
    {
      key: 'controlled',
      title: 'Controlled value',
      description:
        'Use value and onValueChange to control the selected values and react to changes in the checkbox group.',
      howToUse: 'The value is an array containing the values of all currently selected options.',
      code: `const [selected, setSelected] = useState<string[]>(['admin']);

<Field.CheckboxGroup
  testId="roles"
  options={roles}
  value={selected}
  onValueChange={setSelected}
/>`,
    },
    {
      key: 'form',
      title: 'Form Integration',
      description:
        'CheckboxGroup can be integrated with the form validation system using the name prop.',
      howToUse:
        'Provide a name inside a Form to bind the field. You can also provide a label and description for the field.',
      code: `<Field.CheckboxGroup
  name="roles"
  testId="roles"
  label="User Roles"
  description="Select the roles assigned to this user."
  options={roles}
/>`,
    },
  ],
};

const SCHEMA = yup.object({ roles: yup.array().of(yup.string().required()).min(1).required() });

export default function CheckboxGroupDoc() {
  const [selected, setSelected] = useState<string[]>(['admin']);

  return (
    <ExamplesPage
      content={CONTENT}
      previews={{
        basic: <Field.CheckboxGroup testId="checkbox-group-options" options={roles} />,
        layout: (
          <Field.CheckboxGroup
            testId="checkbox-group-horizontal"
            options={roles}
            layout="horizontal"
          />
        ),
        sizes: (
          <div className="space-y-5">
            <Field.CheckboxGroup testId="checkbox-group-small" options={roles} size="small" />
            <Field.CheckboxGroup testId="checkbox-group-default" options={roles} size="default" />
            <Field.CheckboxGroup testId="checkbox-group-large" options={roles} size="large" />
          </div>
        ),
        shapes: (
          <div className="space-y-5">
            <Field.CheckboxGroup testId="checkbox-group-square" options={roles} shape="square" />
            <Field.CheckboxGroup testId="checkbox-group-circle" options={roles} shape="circle" />
          </div>
        ),
        disabled: <Field.CheckboxGroup testId="checkbox-group-disabled" options={disabledRoles} />,
        controlled: (
          <div className="w-full space-y-4">
            <Field.CheckboxGroup
              testId="checkbox-group-controlled"
              options={roles}
              value={selected}
              onValueChange={setSelected}
            />
            <CurrentValue value={selected} empty="None" />
          </div>
        ),
        form: (
          <FormDemo testId="checkbox-group-form" schema={SCHEMA} defaultValues={{ roles: [] }}>
            <Field.CheckboxGroup
              name="roles"
              testId="checkbox-group-form-roles"
              label="User Roles"
              description="Select the roles assigned to this user."
              options={roles}
            />
          </FormDemo>
        ),
      }}
    />
  );
}
