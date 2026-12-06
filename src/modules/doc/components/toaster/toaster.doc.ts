import type { ExamplesPageContent } from '@/modules/doc/shared/ExamplesPage';

const button = (variant: string, label: string) =>
  `<Button testId="toast" variant="${variant}" onClick={show}>\n  ${label}\n</Button>`;

export const TOASTER_DOC: ExamplesPageContent = {
  title: 'Toaster',
  description:
    'A notification utility for displaying informative, success, warning, and error messages throughout the application.',
  importCode: `import { info, success, error, warn } from '@/utils/toast';`,
  importDescription: 'Import the toast notification functions from the shared toast utility.',
  examplesDescription: 'Common usage examples of the toast notification utility.',
  examples: [
    {
      key: 'info',
      title: 'Info',
      description:
        'Display an informational notification to provide additional context to the user.',
      howToUse:
        'Use info with a title and optional body. An optional action callback can also be provided.',
      codeArr: [
        {
          header: 'Handler',
          code: `const show = () => info('Profile Updated', 'Your profile has been updated successfully.');`,
        },
        { header: 'TSX', code: button('default', 'Show Info') },
      ],
    },
    {
      key: 'success',
      title: 'Success',
      description: 'Display a success notification after an operation has completed successfully.',
      howToUse: 'Use success with an optional message body to indicate a successful operation.',
      codeArr: [
        {
          header: 'Handler',
          code: `const show = () => success('Your changes have been saved successfully.');`,
        },
        { header: 'TSX', code: button('success', 'Show Success') },
      ],
    },
    {
      key: 'error',
      title: 'Error',
      description: 'Display an error notification when an operation fails.',
      howToUse:
        'Use error with an optional message body to inform the user about an unsuccessful operation.',
      codeArr: [
        { header: 'Handler', code: `const show = () => error('Unable to save your changes.');` },
        { header: 'TSX', code: button('danger', 'Show Error') },
      ],
    },
    {
      key: 'warn',
      title: 'Warning',
      description:
        'Display a warning notification when the user needs to review or pay attention to something.',
      howToUse: 'Use warn with an optional message body to display a warning notification.',
      codeArr: [
        {
          header: 'Handler',
          code: `const show = () => warn('Please review your changes before continuing.');`,
        },
        { header: 'TSX', code: button('warning', 'Show Warning') },
      ],
    },
    {
      key: 'action',
      title: 'With Action',
      description:
        'Display a notification with an action callback that runs when the toast is clicked.',
      howToUse:
        'Pass a callback as the third argument to info to handle an action when the notification is clicked.',
      codeArr: [
        {
          header: 'Handler',
          code: `const show = () =>
  info('New Message', 'You have a new message.', () => openInbox());`,
        },
        { header: 'TSX', code: button('default', 'Show Action') },
      ],
    },
  ],
};
