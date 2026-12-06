import { ErrorPlaceholder } from '@/components/placeholders';
import { TEST_IDS } from '@/constants/testIds';
import { tryAgain } from '@/router/offline';

export default function NoInternet() {
  return (
    <ErrorPlaceholder
      fullPage
      testId={TEST_IDS.errorPage.action}
      icon="hugeicons--wifi-disconnected-01"
      title="Oops! It seems like your internet connection is slow or not working at all."
      description="Please check your connection or try again."
      buttonLabel="Try Again"
      buttonAction={tryAgain}
    />
  );
}
