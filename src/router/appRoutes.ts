import type { RouteObject } from 'react-router';
import { componentsRoutes } from '@/modules/doc/components/components.routes';
import { formsRoutes } from '@/modules/doc/forms/forms.routes';
import { hooksRoutes } from '@/modules/doc/hooks/hooks.routes';
import { documentationRoutes } from '@/modules/doc/documentation/doc.routes';
import { page } from './page';

/**
 * The pages inside the app shell (`AppLayout`). The sidebar is built from this list: a route with
 * `handle.sidebar` is a section, and its children with `handle.sidebar` are its links.
 */
export const appRoutes: RouteObject[] = [
  {
    index: true,
    lazy: page(() => import('@/modules/doc/documentation/pages/index')),
    handle: { title: 'Dashboard' },
  },
  documentationRoutes,
  componentsRoutes,
  formsRoutes,
  hooksRoutes,
];
