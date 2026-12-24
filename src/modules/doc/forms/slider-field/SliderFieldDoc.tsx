import { useState } from 'react';
import { Field } from '@/components';
import { ExamplesPage, type ExamplesPageContent } from '@/modules/doc/shared/ExamplesPage';

const CONTENT: ExamplesPageContent = {
  title: 'Slider',
  description:
    'Picks a number, or a range of two numbers, by dragging a thumb or with the keyboard. It follows the right-to-left direction, shows marks and a value label, and validates with rules.slider and rules.range.',
  importCode: `import { Field } from '@/components';
import { rules } from '@/lib/yup';`,
  importDescription:
    'The slider is a field like the others: bind it by name in a form, or use value and onValueChange.',
  examplesDescription: 'The value is a number for one thumb and [from, to] for a range.',
  examples: [
    {
      key: 'basic',
      title: 'Single value',
      description: 'A number. An untouched slider holds its minimum.',
      howToUse:
        'Use value and onValueChange, or name inside a Form. showValue prints the value above the track.',
      code: `const [volume, setVolume] = useState(40);

<Field.Slider value={volume} onValueChange={(v) => setVolume(Number(v))} label="Volume" showValue testId="volume" />`,
    },
    {
      key: 'range',
      title: 'Range',
      description: 'Two thumbs. The value is an array, and minStepsBetweenThumbs keeps them apart.',
      howToUse: 'Pass range, or give an array as the value.',
      code: `<Field.Slider
  range
  value={price}
  onValueChange={(v) => setPrice(v as number[])}
  min={0}
  max={500}
  step={10}
  minStepsBetweenThumbs={2}
  showValue
  formatValue={(v) => \`$\${v}\`}
  label="Price"
  testId="price"
/>`,
    },
    {
      key: 'marks',
      title: 'Marks',
      description: 'Ticks under the track, with optional labels.',
      howToUse: 'marks is true (every step, up to 20) or a list of numbers or { value, label }.',
      code: `<Field.Slider min={1} max={5} step={1} marks label="Quality" testId="quality" />

<Field.Slider
  marks={[
    { value: 0, label: 'Low' },
    { value: 50, label: 'Medium' },
    { value: 100, label: 'High' },
  ]}
  label="Level"
  testId="level"
/>`,
    },
    {
      key: 'format',
      title: 'Formatted value',
      description: 'formatValue shapes the value label and the text screen readers hear.',
      howToUse: 'Use the formatters of @/utils/format for currencies and dates.',
      code: `<Field.Slider showValue formatValue={(v) => \`\${v}%\`} label="Discount" testId="discount" />`,
    },
    {
      key: 'vertical',
      title: 'Vertical',
      description: 'Give the slider a height; the thumb moves with the arrow keys too.',
      howToUse: 'orientation="vertical".',
      code: `<div className="h-48">
  <Field.Slider orientation="vertical" label="Level" testId="vertical" />
</div>`,
    },
    {
      key: 'sizes',
      title: 'Sizes',
      description: 'Small, default and large share the size scale of the other fields.',
      howToUse: 'size="small" | "default" | "large".',
      code: `<Field.Slider size="small" label="Small" testId="small" />
<Field.Slider label="Default" testId="default" />
<Field.Slider size="large" label="Large" testId="large" />`,
    },
    {
      key: 'states',
      title: 'Disabled and read only',
      description: 'Read only keeps full contrast so the value stays readable.',
      howToUse: 'disabled dims the field; readOnly only blocks changes.',
      code: `<Field.Slider value={40} disabled label="Disabled" testId="disabled" />
<Field.Slider value={40} readOnly label="Read only" testId="readonly" />`,
    },
    {
      key: 'commit',
      title: 'Commit on release',
      description:
        'One callback when the user lets go, instead of one per step: save here, not on change.',
      howToUse: 'Use onValueCommit.',
      code: `<Field.Slider label="Brightness" testId="brightness" onValueCommit={(value) => save(value)} />`,
    },
    {
      key: 'form',
      title: 'Form and validation',
      description:
        'rules.slider checks one number against min, max and step; rules.range checks both ends and the gap.',
      howToUse: 'Bind by name; messages come from the yup namespace of your locale.',
      code: `const schema = yup.object({
  // A single value inside min..max on the step grid.
  volume: rules.slider({ min: 0, max: 100, step: 5, label: 'Volume' }),
  // [from, to], inside min..max, at least 10 apart.
  price: rules.range({ min: 0, max: 500, step: 10, minGap: 10, label: 'Price' }),
});

<Field.Slider name="volume" step={5} label="Volume" testId="volume" />
<Field.Slider name="price" range max={500} step={10} label="Price" testId="price" />`,
    },
  ],
};

const asNumber = (value: number | number[]) => (Array.isArray(value) ? (value[0] ?? 0) : value);
const asRange = (value: number | number[]): number[] =>
  Array.isArray(value) ? value : [value, value];

export default function SliderFieldDoc() {
  const [volume, setVolume] = useState(40);
  const [price, setPrice] = useState([100, 300]);
  const [committed, setCommitted] = useState<number | number[] | null>(null);

  return (
    <ExamplesPage
      content={CONTENT}
      previews={{
        basic: (
          <Field.Slider
            testId="doc-slider-basic"
            value={volume}
            onValueChange={(v) => setVolume(asNumber(v))}
            label="Volume"
            showValue
          />
        ),
        range: (
          <Field.Slider
            testId="doc-slider-range"
            range
            value={price}
            onValueChange={(v) => setPrice(asRange(v))}
            min={0}
            max={500}
            step={10}
            minStepsBetweenThumbs={2}
            showValue
            formatValue={(v) => `$${v}`}
            label="Price"
          />
        ),
        marks: (
          <div className="flex w-full flex-col gap-8">
            <Field.Slider
              testId="doc-slider-marks-steps"
              min={1}
              max={5}
              step={1}
              marks
              label="Quality"
              defaultValue={3}
            />
            <Field.Slider
              testId="doc-slider-marks-list"
              defaultValue={50}
              marks={[
                { value: 0, label: 'Low' },
                { value: 50, label: 'Medium' },
                { value: 100, label: 'High' },
              ]}
              label="Level"
            />
          </div>
        ),
        format: (
          <Field.Slider
            testId="doc-slider-format"
            defaultValue={15}
            showValue
            formatValue={(v) => `${v}%`}
            label="Discount"
          />
        ),
        vertical: (
          <div className="h-48">
            <Field.Slider
              testId="doc-slider-vertical"
              defaultValue={60}
              orientation="vertical"
              label="Level"
            />
          </div>
        ),
        sizes: (
          <div className="flex w-full flex-col gap-6">
            <Field.Slider testId="doc-slider-small" size="small" label="Small" />
            <Field.Slider testId="doc-slider-default" label="Default" />
            <Field.Slider testId="doc-slider-large" size="large" label="Large" />
          </div>
        ),
        states: (
          <div className="flex w-full flex-col gap-6">
            <Field.Slider testId="doc-slider-disabled" value={40} disabled label="Disabled" />
            <Field.Slider testId="doc-slider-readonly" value={40} readOnly label="Read only" />
          </div>
        ),
        commit: (
          <div className="w-full space-y-3">
            <Field.Slider
              testId="doc-slider-commit"
              defaultValue={70}
              label="Brightness"
              onValueCommit={setCommitted}
            />
            <p className="text-text-secondary text-sm">Last saved: {committed ?? '—'}</p>
          </div>
        ),
      }}
    />
  );
}
