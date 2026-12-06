import type { RouteObject } from 'react-router';
import { guestGuard } from '@/router/guards';
import { page } from '@/router/page';

export const authRoutes: RouteObject[] = [
  {
    path: '/auth',
    // Wrapped so the guard is read when a navigation runs (see router/importOrder.spec.ts).
    loader: () => guestGuard(),
    lazy: page(() => import('@/layouts/AuthLayout')),
    children: [
      {
        path: 'login',
        lazy: page(() => import('./pages/Login')),
        handle: { title: 'Sign In' },
      },
    ],
  },
];
