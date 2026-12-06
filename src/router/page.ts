import type { ComponentType } from 'react';

/** A page loaded on first visit: `lazy: page(() => import('./Page'))`. */
export const page =
  (load: () => Promise<{ default: ComponentType }>) =>
  async (): Promise<{ Component: ComponentType }> => ({
    Component: (await load()).default,
  });
