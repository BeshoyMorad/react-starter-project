import type { DocPageContent } from '@/modules/doc/shared/types';

export const DOC_CONTENT: DocPageContent = {
  title: 'Test IDs',
  description:
    'A centralized system for defining test IDs and passing them to components. Use TEST_IDS as the single source of truth for selectors used in automated and component tests.',
  sections: [
    {
      title: 'Where are the Test IDs?',
      description:
        'All test IDs are defined in the src/constants/testIds.ts file. New developers can start from this file when they need to add or find a test selector.',
      structure: `📁 src/
└── 📁 constants/
    └── 📄 testIds.ts`,
      code: `import { TEST_IDS } from '@/constants/testIds';`,
      header: 'Import',
    },
    {
      title: 'Centralized Test IDs',
      description:
        'The testIds.ts file contains the global TEST_IDS object. Keeping selectors in one place prevents duplicated strings and makes test IDs easier to find and maintain.',
      howToUse:
        'Add the test ID to TEST_IDS, then import TEST_IDS and pass the required value to the component through its testId prop.',
      code: `/**
 * Centralized registry for all Test IDs.
 * Use these constants instead of hard-coding
 * test selector strings inside components.
 */
export const TEST_IDS = {
  buttons: {
    submit: 'submit-button',
    cancel: 'cancel-button',
  },
  users: {
    search: 'users-search',
    table: 'users-table',
    create: 'users-create',
  },
  forms: {
    loginEmail: 'login-email',
    loginPassword: 'login-password',
    loginSubmit: 'login-submit',
  },
} as const;`,
      header: 'src/constants/testIds.ts',
    },
    {
      title: 'Component Usage',
      description:
        'Components accept a testId prop so each component can expose a stable selector without hard-coding test IDs inside the component itself. The prop is rendered as the data-test-id attribute.',
      howToUse:
        'Import TEST_IDS from @/constants/testIds and pass the appropriate test ID to the component using the testId prop.',
      codeArr: [
        {
          header: 'Using it',
          code: `import { TEST_IDS } from '@/constants/testIds';
import { Button } from '@/components';

<Button testId={TEST_IDS.buttons.submit}>Submit</Button>`,
        },
        {
          header: 'In a component',
          code: `export function Button({ testId, children }: { testId?: string; children: ReactNode }) {
  return (
    <button data-test-id={testId} type="button">
      {children}
    </button>
  );
}`,
        },
        {
          header: 'In a test',
          code: `// tests/setup.ts configures Testing Library with testIdAttribute: 'data-test-id'
render(<Login />);
await userEvent.click(screen.getByTestId(TEST_IDS.auth.login.submitButton));`,
        },
      ],
    },
  ],
};
