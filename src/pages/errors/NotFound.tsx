import { useNavigate } from 'react-router';
import { ErrorPlaceholder } from '@/components/placeholders';
import { TEST_IDS } from '@/constants/testIds';
import { paths } from '@/router/paths';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <ErrorPlaceholder
      fullPage
      testId={TEST_IDS.errorPage.action}
      icon="hugeicons--alert-02"
      title="Oops! We can't find that page."
      description="The page you’re looking for doesn’t exist or has been removed. Please go back to the home page."
      buttonLabel="Back to home"
      buttonAction={() => void navigate(paths.dashboard.root)}
    />
  );
}
