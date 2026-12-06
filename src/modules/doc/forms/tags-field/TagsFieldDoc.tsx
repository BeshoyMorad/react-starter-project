import { useState } from 'react';
import { Field } from '@/components';
import { CurrentValue } from '@/modules/doc/shared/CurrentValue';
import { ExamplesPage, type ExamplesPageContent } from '@/modules/doc/shared/ExamplesPage';

const CONTENT: ExamplesPageContent = {
  title: 'Tags Input',
  description:
    'A tags input field that allows users to add, remove, and manage multiple string values as tags.',
  importCode: `import { Field } from '@/components';`,
  importDescription: 'Import the TagsInput field from the components library.',
  examplesDescription: 'Different ways to configure and use the TagsInput field.',
  examples: [
    {
      key: 'basic',
      title: 'Basic',
      description: 'A basic tags input for entering multiple values.',
      howToUse:
        'Pass a string array as value with onValueChange to manage the tags. Users can add and remove tags interactively.',
      code: `const [emails, setEmails] = useState<string[]>([]);

<Field.TagsInput
  testId="emails"
  value={emails}
  onValueChange={setEmails}
  placeholder="Add email tag..."
/>`,
    },
    {
      key: 'defaultValue',
      title: 'Default Value',
      description: 'Initialize the input with a predefined list of tags.',
      howToUse:
        'Use defaultValue when you want to provide initial tags without controlling the value yourself.',
      code: `<Field.TagsInput
  testId="tags"
  defaultValue={['React', 'TypeScript']}
  placeholder="Add another tag..."
/>`,
    },
    {
      key: 'disabled',
      title: 'Disabled',
      description: 'Disable the tags input to prevent users from adding or removing tags.',
      howToUse: 'Set disabled to true when the tags input should not be editable.',
      code: `<Field.TagsInput testId="tags" defaultValue={['React', 'TypeScript']} disabled />`,
    },
    {
      key: 'customTag',
      title: 'Custom Tag Class',
      description: 'Customize the appearance of individual tags.',
      howToUse: 'Use tagClass to apply custom Tailwind CSS classes to the rendered tags.',
      code: `<Field.TagsInput
  testId="tags"
  placeholder="Add a tag..."
  tagClass="font-medium text-primary-600 rounded-full px-2 py-1"
/>`,
    },
    {
      key: 'customSlot',
      title: 'Custom Tag',
      description: 'Customize the content of each tag using the renderTag prop.',
      howToUse:
        'renderTag controls how each tag is rendered. It receives the tag as value, plus remove and active.',
      code: `<Field.TagsInput
  testId="tags"
  placeholder="Add a tag..."
  renderTag={({ value }) => (
    <span className="flex items-center gap-1">
      <span>#</span>
      <span>{value}</span>
    </span>
  )}
/>`,
    },
    {
      key: 'controlled',
      title: 'Controlled value',
      description: 'Control the tags value using React state.',
      howToUse: 'Pass a string array as value to read and update the current list of tags.',
      code: `const [tags, setTags] = useState<string[]>([]);

<Field.TagsInput testId="tags" value={tags} onValueChange={setTags} />`,
    },
  ],
};

export default function TagsFieldDoc() {
  const [emails, setEmails] = useState<string[]>([]);
  const [tags, setTags] = useState<string[]>([]);

  return (
    <ExamplesPage
      content={CONTENT}
      previews={{
        basic: (
          <Field.TagsInput
            testId="direct-emails-input"
            value={emails}
            onValueChange={setEmails}
            placeholder="Add email tag..."
          />
        ),
        defaultValue: (
          <Field.TagsInput
            testId="tags-default-value"
            defaultValue={['React', 'TypeScript']}
            placeholder="Add another tag..."
          />
        ),
        disabled: (
          <Field.TagsInput testId="tags-disabled" defaultValue={['React', 'TypeScript']} disabled />
        ),
        customTag: (
          <Field.TagsInput
            testId="tags-custom-class"
            defaultValue={['React']}
            placeholder="Add a tag..."
            tagClass="font-medium text-primary-600 rounded-full px-2 py-1"
          />
        ),
        customSlot: (
          <Field.TagsInput
            testId="tags-custom-slot"
            defaultValue={['react']}
            placeholder="Add a tag..."
            renderTag={({ value }) => (
              <span className="flex items-center gap-1">
                <span>#</span>
                <span>{value}</span>
              </span>
            )}
          />
        ),
        controlled: (
          <div className="w-full space-y-4">
            <Field.TagsInput
              testId="tags-controlled"
              value={tags}
              onValueChange={setTags}
              placeholder="Add a tag..."
            />
            <CurrentValue value={tags} empty="No tags" />
          </div>
        ),
      }}
    />
  );
}
