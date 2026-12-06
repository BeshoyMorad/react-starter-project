import { Button } from '@/components';
import { ExamplesPage } from '@/modules/doc/shared/ExamplesPage';
import { error, info, success, warn } from '@/utils/toast';
import { TOASTER_DOC } from './toaster.doc';

export default function ToasterDoc() {
  return (
    <ExamplesPage
      content={TOASTER_DOC}
      previews={{
        info: (
          <Button
            testId="toaster-info-button"
            onClick={() => info('Profile Updated', 'Your profile has been updated successfully.')}
          >
            Show Info
          </Button>
        ),
        success: (
          <Button
            testId="toaster-success-button"
            variant="success"
            onClick={() => success('Your changes have been saved successfully.')}
          >
            Show Success
          </Button>
        ),
        error: (
          <Button
            testId="toaster-error-button"
            variant="danger"
            onClick={() => error('Unable to save your changes.')}
          >
            Show Error
          </Button>
        ),
        warn: (
          <Button
            testId="toaster-warn-button"
            variant="warning"
            onClick={() => warn('Please review your changes before continuing.')}
          >
            Show Warning
          </Button>
        ),
        action: (
          <Button
            testId="toaster-action-button"
            onClick={() =>
              info('New Message', 'You have a new message.', () => success('Action clicked'))
            }
          >
            Show Action
          </Button>
        ),
      }}
    />
  );
}
