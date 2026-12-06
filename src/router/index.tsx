import { createBrowserRouter, type RouteObject } from 'react-router';
import RootLayout from '@/layouts/RootLayout';
import RouteError from '@/layouts/RouteError';
import NoInternet from '@/pages/errors/NoInternet';
import { paths } from './paths';
import { authGuard, offlineGuard } from './guards';
import { appRoutes } from './appRoutes';
import { page } from './page';
import { authRoutes } from '@/modules/auth/auth.routes';

export const routes: RouteObject[] = [
  {
    Component: RootLayout,
    ErrorBoundary: RouteError,
    // Shown on first load while the guards run and the first page's code arrives: a blank screen
    // for a few milliseconds instead of a flash of half-built layout.
    HydrateFallback: () => null,
    // Runs before every navigation: a page change while offline goes to the no-internet page.
    // Guards are wrapped so they are read when a navigation runs, not while this module loads:
    // the guards import the store, which imports this router (see importOrder.spec.ts).
    loader: (args) => offlineGuard(args),
    shouldRevalidate: () => true,
    children: [
      {
        path: paths.dashboard.root,
        loader: (args) => authGuard(args),
        lazy: page(() => import('@/layouts/AppLayout')),
        children: appRoutes,
      },
      ...authRoutes,
      {
        path: paths.errors.accessDenied,
        lazy: page(() => import('@/pages/errors/AccessDenied')),
        handle: { title: 'Access Denied' },
      },
      {
        path: paths.errors.serverError,
        lazy: page(() => import('@/pages/errors/InternalServerError')),
        handle: { title: 'Internal Server Error' },
      },
      {
        path: paths.errors.noInternet,
        // In the main bundle, not lazy: it is shown when the network is gone, so it can't be fetched.
        Component: NoInternet,
        handle: { title: 'No Internet Connection' },
      },
      {
        path: '*',
        lazy: page(() => import('@/pages/errors/NotFound')),
        handle: { title: 'Page Not Found' },
      },
    ],
  },
];

// Stores and API code import this router directly and call `router.navigate()`. The import loop
// (router → guards → store → router) is safe: the router is only used when a function runs.
const router = createBrowserRouter(routes);

export default router;
