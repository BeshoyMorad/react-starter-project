import { useState } from 'react';
import { ConfirmSwitch } from '@/components';
import { ExamplesPage, type ExamplesPageContent } from '@/modules/doc/shared/ExamplesPage';

const CONTENT: ExamplesPageContent = {
  title: 'Confirm Switch',
  description:
    'A switch that asks before it changes. Clicking opens a confirm dialog; the switch takes the new value only when the user confirms and the optional action succeeds. Cancel, Esc or a failed action leave it as it was.',
  importCode: `import { ConfirmSwitch } from '@/components';`,
  importDescription: 'It is built on Switch and ConfirmDialog.',
  examplesDescription: 'value and onValueChange hold the value; the callbacks say what happened.',
  examples: [
    {
      key: 'basic',
      title: 'Basic',
      description: 'Default texts, no action: confirming flips the switch.',
      howToUse: 'Use value, onValueChange and a label. Listen to onConfirm and onCancel.',
      code: `const [enabled, setEnabled] = useState(false);

<ConfirmSwitch value={enabled} onValueChange={setEnabled} label="Notifications" testId="notifications" />`,
    },
    {
      key: 'async',
      title: 'With an action',
      description:
        'The dialog stays busy while the action runs. A rejected action keeps the value and calls onError.',
      howToUse: 'confirmAction receives the value the switch is going to take.',
      code: `<ConfirmSwitch
  value={active}
  onValueChange={setActive}
  label="Account active"
  testId="account"
  confirmAction={(next) => api.setActive(next)}
  onError={(error) => notifyError(error)}
/>`,
    },
    {
      key: 'text',
      title: 'Different texts for on and off',
      description: 'Each direction has its own title, description, buttons and button colour.',
      howToUse: 'confirmOn and confirmOff take a ConfirmSwitchDialog.',
      code: `<ConfirmSwitch
  label="Published"
  testId="published"
  confirmOn={{ title: 'Publish this page?', description: 'Visitors will see it.', confirmLabel: 'Publish' }}
  confirmOff={{
    title: 'Unpublish this page?',
    description: 'It will disappear from the site.',
    confirmLabel: 'Unpublish',
    confirmVariant: 'danger',
  }}
/>`,
    },
  ],
};

// Pretends to call a server: it refuses to deactivate, so both outcomes can be seen.
const save = (next: boolean) =>
  new Promise<void>((resolve, reject) =>
    setTimeout(() => (next ? resolve() : reject(new Error('The server refused'))), 800)
  );

export default function ConfirmSwitchDoc() {
  const [enabled, setEnabled] = useState(false);
  const [active, setActive] = useState(true);
  const [published, setPublished] = useState(false);
  const [message, setMessage] = useState('');

  return (
    <ExamplesPage
      content={CONTENT}
      previews={{
        basic: (
          <ConfirmSwitch
            testId="doc-confirm-switch-basic"
            value={enabled}
            onValueChange={setEnabled}
            label="Notifications"
          />
        ),
        async: (
          <div className="space-y-2">
            <ConfirmSwitch
              testId="doc-confirm-switch-async"
              value={active}
              onValueChange={setActive}
              label="Account active (turning it off fails)"
              confirmAction={save}
              onConfirm={(next) => setMessage(`Saved: ${next}`)}
              onError={(error) => setMessage(error instanceof Error ? error.message : 'Failed')}
            />
            <p className="text-text-secondary text-sm">{message || '—'}</p>
          </div>
        ),
        text: (
          <ConfirmSwitch
            testId="doc-confirm-switch-text"
            value={published}
            onValueChange={setPublished}
            label="Published"
            confirmOn={{
              title: 'Publish this page?',
              description: 'Visitors will see it.',
              confirmLabel: 'Publish',
            }}
            confirmOff={{
              title: 'Unpublish this page?',
              description: 'It will disappear from the site.',
              confirmLabel: 'Unpublish',
              confirmVariant: 'danger',
            }}
          />
        ),
      }}
    />
  );
}
