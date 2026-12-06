import { useState } from 'react';
import { Field } from '@/components';
import { ExamplesPage, type ExamplesPageContent } from '@/modules/doc/shared/ExamplesPage';

const PRESETS = [
  '#6366f1',
  '#3b82f6',
  '#06b6d4',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#ec4899',
  '#1e293b',
];

const CONTENT: ExamplesPageContent = {
  title: 'Color Input',
  description:
    'A specialized color picker input combining a live swatch preview, popover preset palette, system picker sync, optional screen eyedropper, and direct hex input with clipboard copying.',
  importCode: `import { Field } from '@/components';`,
  importDescription: 'Import the Color field from the Field namespace.',
  examplesDescription:
    'Explore interactive examples demonstrating different configurations and use cases.',
  examples: [
    {
      key: 'basic',
      title: 'Basic Usage',
      description: 'Standard color input with a controlled value.',
      howToUse: 'Pass a color string (hex format like #3b82f6) as value, with onValueChange.',
      code: `const [color, setColor] = useState('#3b82f6');

<Field.Color testId="color" value={color} onValueChange={setColor} />`,
    },
    {
      key: 'withLabel',
      title: 'With Label & Description',
      description: 'Form field presentation with accessible label and helper text.',
      howToUse: 'Pass label and description props to provide context for the form field.',
      code: `<Field.Color
  testId="brand"
  label="Primary Brand Color"
  description="Choose the primary accent hue for your application theme."
  value={brandColor}
  onValueChange={setBrandColor}
/>`,
    },
    {
      key: 'eyeDropper',
      title: 'Optional Eye Dropper',
      description:
        'The eye dropper feature is disabled by default. Pass showEyeDropper to enable it.',
      howToUse: 'Pass showEyeDropper to activate the screen sampling eyedropper tool.',
      code: `<Field.Color
  testId="color"
  label="With Screen Eye Dropper"
  description="The eye dropper is optional (disabled by default). Enable it with showEyeDropper."
  showEyeDropper
  value={color}
  onValueChange={setColor}
/>`,
    },
    {
      key: 'customPresets',
      title: 'Curated Palette Presets',
      description: 'Customize the swatch choices available in the popover palette.',
      howToUse: 'Provide an array of hex color strings to the presets prop.',
      code: `<Field.Color
  testId="color"
  label="Custom Palette"
  description="Restricted or curated color swatches for brand consistency."
  presets={['#6366f1', '#3b82f6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#1e293b']}
  value={color}
  onValueChange={setColor}
/>`,
    },
    {
      key: 'states',
      title: 'Disabled & Readonly States',
      description: 'Prevent interaction when the field is locked or non-editable.',
      howToUse: 'Use the disabled or readOnly boolean props.',
      code: `<Field.Color testId="disabled" label="Disabled State" disabled value="#3b82f6" />
<Field.Color testId="readonly" label="Read-only State" readOnly value="#10b981" />`,
    },
    {
      key: 'livePreview',
      title: 'Interactive Theme Preview',
      description: 'See live theme updates driven by the Color Input.',
      howToUse: 'Use the color input value in component styles or dynamic CSS variables.',
      code: `<div
  className="flex items-center justify-between rounded-xl border p-5"
  style={{ backgroundColor: color + '18', borderColor: color }}
>
  <p className="text-sm font-semibold" style={{ color }}>Dynamic Theme Card</p>
  <div className="size-8 rounded-full" style={{ backgroundColor: color }} />
</div>`,
    },
  ],
};

/** A color field clears to `undefined`; these examples keep a string, so it falls back to empty. */
const keep = (set: (value: string) => void) => (value?: string) => set(value ?? '');

export default function ColorFieldDoc() {
  const [basic, setBasic] = useState('#3b82f6');
  const [brand, setBrand] = useState('#6366f1');
  const [dropper, setDropper] = useState('#f59e0b');
  const [custom, setCustom] = useState('#10b981');
  const [card, setCard] = useState('#6366f1');

  return (
    <ExamplesPage
      content={CONTENT}
      previews={{
        basic: <Field.Color testId="color-basic" value={basic} onValueChange={keep(setBasic)} />,
        withLabel: (
          <Field.Color
            testId="color-with-label"
            label="Primary Brand Color"
            description="Choose the primary accent hue for your application theme."
            value={brand}
            onValueChange={keep(setBrand)}
          />
        ),
        eyeDropper: (
          <Field.Color
            testId="color-eyedropper"
            label="With Screen Eye Dropper"
            description="The eye dropper is optional (disabled by default). Enable it with showEyeDropper."
            showEyeDropper
            value={dropper}
            onValueChange={keep(setDropper)}
          />
        ),
        customPresets: (
          <Field.Color
            testId="color-custom-presets"
            label="Custom Palette"
            description="Restricted or curated color swatches for brand consistency."
            presets={PRESETS}
            value={custom}
            onValueChange={keep(setCustom)}
          />
        ),
        states: (
          <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
            <Field.Color testId="color-disabled" label="Disabled State" disabled value="#3b82f6" />
            <Field.Color testId="color-readonly" label="Read-only State" readOnly value="#10b981" />
          </div>
        ),
        livePreview: (
          <div className="flex w-full flex-col gap-4">
            <Field.Color
              testId="color-preview"
              label="Card Accent Preview"
              value={card}
              onValueChange={keep(setCard)}
            />
            <div
              className="flex items-center justify-between rounded-xl border p-5 shadow-sm transition-all duration-300"
              style={{
                backgroundColor: `${card}18`,
                borderColor: card,
                boxShadow: `0 4px 20px ${card}20`,
              }}
            >
              <div className="space-y-1">
                <p className="text-sm font-semibold" style={{ color: card }}>
                  Dynamic Theme Card
                </p>
                <p className="text-text-secondary text-xs">Active Color: {card}</p>
              </div>
              <div className="size-8 rounded-full shadow-inner" style={{ backgroundColor: card }} />
            </div>
          </div>
        ),
      }}
    />
  );
}
