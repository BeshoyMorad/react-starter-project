import { useRouteError } from 'react-router';
import { ErrorPlaceholder } from '@/components/placeholders';
import serverErrorImage from '@/assets/images/internalServerError.png';

const isChunkLoadError = (error: unknown) =>
  error instanceof Error &&
  (error.message.includes('Failed to fetch dynamically imported module') ||
    error.message.includes('Importing a module script failed'));

/**
 * Shown when a route fails to load or render. After a deploy, an old tab asks for page chunks
 * that no longer exist: reload once to get the new assets, and show the error if that fails.
 */
export default function RouteError() {
  const error = useRouteError();

  // Offline, a reload only swaps this page for the browser's own offline page.
  if (isChunkLoadError(error) && navigator.onLine) {
    const key = `chunk-load-retry-${window.location.pathname}`;
    if (!sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, 'true');
      // eslint-disable-next-line no-console
      console.warn(
        '[Router Dynamic Import Error]: forcing page reload to retrieve latest assets',
        error
      );
      window.location.reload();
      return null;
    }
    sessionStorage.removeItem(key);
    // eslint-disable-next-line no-console
    console.error('[Router Dynamic Import Error]: Reload did not resolve the issue.', error);
  } else {
    // eslint-disable-next-line no-console
    console.error('[Route Error]:', error);
  }

  return (
    <ErrorPlaceholder
      fullPage
      image={serverErrorImage}
      title="Something went wrong"
      description="An unexpected error occurred while loading this page."
      buttonLabel="Try again"
      buttonAction={() => window.location.reload()}
    />
  );
}
