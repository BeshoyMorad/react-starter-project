import { useEffect } from 'react';
import { Outlet, useMatches } from 'react-router';
import type { RouteHandle } from '@/router/navigation';

/** The top route: sets the document title from the deepest route that declares one. */
export default function RootLayout() {
  const matches = useMatches();
  const title = matches
    .map((match) => (match.handle as RouteHandle | undefined)?.title)
    .filter(Boolean)
    .at(-1);

  useEffect(() => {
    if (title) document.title = title;
  }, [title]);

  return <Outlet />;
}
