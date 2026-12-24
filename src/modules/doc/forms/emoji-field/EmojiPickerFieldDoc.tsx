import { useState } from 'react';
import { EmojiPickerPanel, Field } from '@/components';
import { ExamplesPage, type ExamplesPageContent } from '@/modules/doc/shared/ExamplesPage';

const CONTENT: ExamplesPageContent = {
  title: 'Emoji Picker',
  description:
    'Chooses one emoji and emits it as a string. The lists come from emojibase-data and load per language only when the picker opens, so nothing is added to the first bundle.',
  importCode: `import { Field, EmojiPickerPanel } from '@/components';`,
  importDescription: 'A field like the others, plus the panel for custom layouts.',
  examplesDescription: 'Search, categories, skin tones and recently used emojis are built in.',
  examples: [
    {
      key: 'basic',
      title: 'Basic',
      description: 'The value is the emoji character, or an empty string.',
      howToUse: 'Use value and onValueChange, or bind by name in a Form.',
      code: `const [mood, setMood] = useState('😀');

<Field.EmojiPicker value={mood} onValueChange={setMood} label="Mood" testId="mood" />`,
    },
    {
      key: 'select',
      title: 'Selection details and clear',
      description: 'Store more than the character, and let the user remove the choice.',
      howToUse: 'clearable shows a clear button. onSelect receives { emoji, label, hexcode }.',
      code: `<Field.EmojiPicker
  value={mood}
  onValueChange={setMood}
  clearable
  label="Mood"
  testId="mood"
  onSelect={({ emoji, label, hexcode }) => save(emoji, label, hexcode)}
/>`,
    },
    {
      key: 'locale',
      title: 'Language',
      description:
        'Emoji names and the search follow the locale. Languages without a list (Arabic) use English.',
      howToUse: 'locale="es" | "fr" | "de" | "ja" | "zh" ... (en is the default).',
      code: `<Field.EmojiPicker locale="fr" label="Humeur" testId="mood-fr" />`,
    },
    {
      key: 'options',
      title: 'Options',
      description: 'Turn off the recent list, hide skin tones, drop emojis or change the grid.',
      howToUse: 'recent, hideSkinTones, exclude, columns, recentKey.',
      code: `<Field.EmojiPicker
  recent={false}
  hideSkinTones
  exclude={['💩']}
  columns={6}
  label="Reaction"
  testId="reaction"
/>`,
    },
    {
      key: 'panel',
      title: 'Panel only',
      description: 'The same grid without the field, for your own popover or toolbar.',
      howToUse: 'EmojiPickerPanel calls onSelect.',
      code: `<EmojiPickerPanel value={last} onSelect={({ emoji }) => setLast(emoji)} />`,
    },
    {
      key: 'form',
      title: 'Form and validation',
      description: 'An empty field holds an empty string, so required rules work as for text.',
      howToUse: 'Bind by name and use rules.text.',
      code: `const schema = yup.object({ mood: rules.text({ label: 'Mood' }) });

<Field.EmojiPicker name="mood" label="Mood" testId="mood" />`,
    },
  ],
};

export default function EmojiPickerFieldDoc() {
  const [basic, setBasic] = useState('😀');
  const [detailed, setDetailed] = useState('');
  const [detail, setDetail] = useState('');
  const [panel, setPanel] = useState('');

  return (
    <ExamplesPage
      content={CONTENT}
      previews={{
        basic: (
          <div className="w-full max-w-xs">
            <Field.EmojiPicker
              testId="doc-emoji-basic"
              value={basic}
              onValueChange={setBasic}
              label="Mood"
            />
          </div>
        ),
        select: (
          <div className="w-full max-w-xs space-y-3">
            <Field.EmojiPicker
              testId="doc-emoji-select"
              value={detailed}
              onValueChange={setDetailed}
              clearable
              label="Mood"
              onSelect={({ emoji, label, hexcode }) => setDetail(`${emoji} ${label} (${hexcode})`)}
            />
            <p className="text-text-secondary text-sm">{detail || '—'}</p>
          </div>
        ),
        locale: (
          <div className="w-full max-w-xs">
            <Field.EmojiPicker testId="doc-emoji-fr" locale="fr" label="Humeur" />
          </div>
        ),
        options: (
          <div className="w-full max-w-xs">
            <Field.EmojiPicker
              testId="doc-emoji-options"
              recent={false}
              hideSkinTones
              exclude={['💩']}
              columns={6}
              label="Reaction"
            />
          </div>
        ),
        panel: (
          <div className="flex flex-col items-start gap-3">
            <EmojiPickerPanel
              testId="doc-emoji-panel"
              className="rounded-lg border"
              value={panel}
              recent={false}
              onSelect={({ emoji }) => setPanel(emoji)}
            />
            <p className="text-text-secondary text-sm">Chosen: {panel || '—'}</p>
          </div>
        ),
      }}
    />
  );
}
