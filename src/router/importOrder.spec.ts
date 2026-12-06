import { describe, it, expect, vi, beforeEach } from 'vitest';

// The router, the guards, the auth store and the offline flow import each other. The route table
// reads the guards while the router module loads, so whichever of them an app imports first,
// loading must not hit a binding that is not ready yet ("Cannot access X before initialization").
// The dev server loads modules in the app's own import order, unlike the production bundle.
// Vitest reads a binding that is not ready as `undefined` instead of throwing, so the spec checks
// that every guard really reached its route.

const entries = {
  'router/offline': () => import('@/router/offline'),
  'router/guards': () => import('@/router/guards'),
  'router/redirect': () => import('@/router/redirect'),
  'stores/auth': () => import('@/stores/auth'),
  'lib/api/interceptors': () => import('@/lib/api/interceptors'),
  'pages/errors/NoInternet': () => import('@/pages/errors/NoInternet'),
  router: () => import('@/router'),
};

describe('router import order', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it.each(Object.entries(entries))('loads when %s is imported first', async (_, load) => {
    await load();
    const { default: router } = await import('@/router');

    const [root] = router.routes;
    expect(root?.loader).toBeTypeOf('function');
    expect(root?.children?.every((route) => !('loader' in route) || route.loader)).toBe(true);
    expect(root?.children?.[0]?.loader).toBeTypeOf('function');
    expect(root?.children?.every((route) => route.Component || route.element || route.lazy)).toBe(
      true
    );
  });
});
