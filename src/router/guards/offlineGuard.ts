import { redirect, type LoaderFunctionArgs } from 'react-router';
import { setOnline } from '@/hooks/useNetwork';
import { paths } from '@/router/paths';

// No import of `@/router` (or of `@/router/offline`, which imports it): the route table reads
// this guard while the router module is still loading, so it must not be part of that loop.

/** Root loader: a navigation while offline goes to the no-internet page instead. */
export const offlineGuard = ({ request }: LoaderFunctionArgs) => {
  const url = new URL(request.url);
  if (navigator.onLine || url.pathname === paths.errors.noInternet) return null;

  setOnline(false);
  const target = `${url.pathname}${url.search}`;
  return redirect(`${paths.errors.noInternet}?${new URLSearchParams({ redirect: target })}`);
};
