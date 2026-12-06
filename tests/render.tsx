import type { ReactElement, ReactNode } from 'react';
import { render, renderHook, type RenderOptions } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router';

export interface RenderWithProvidersOptions extends Omit<RenderOptions, 'wrapper'> {
  queryClient?: QueryClient;
  /** The URL the component is rendered at (for links and `useLocation`). */
  route?: string;
}

/** A fresh client per test: no retries, nothing kept after the test. */
export const createTestQueryClient = () =>
  new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });

function providers(queryClient: QueryClient, route: string) {
  return function Providers({ children }: { children: ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
      </QueryClientProvider>
    );
  };
}

/** Renders a component with the app's providers: TanStack Query and a memory router. */
export function renderWithProviders(ui: ReactElement, options: RenderWithProvidersOptions = {}) {
  const { queryClient = createTestQueryClient(), route = '/', ...rest } = options;
  return { queryClient, ...render(ui, { wrapper: providers(queryClient, route), ...rest }) };
}

/** Runs a hook inside the same providers and returns its live result. */
export function renderHookWithProviders<T>(
  hook: () => T,
  options: RenderWithProvidersOptions = {}
) {
  const { queryClient = createTestQueryClient(), route = '/' } = options;
  return { queryClient, ...renderHook(hook, { wrapper: providers(queryClient, route) }) };
}
