import { describe, it, expect, beforeAll } from 'vitest';
import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider, type RouteObject } from 'react-router';
import { QueryClientProvider } from '@tanstack/react-query';
import { appRoutes } from '@/router/appRoutes';
import { setLocale, setupI18n } from '@/locales';
import { createTestQueryClient } from '@/tests/render';
import { navSections } from '@/router/navigation';

// Every page of the showcase must render: a broken import, a missing locale key or a wrong prop
// shows up here before anyone opens the page.
const urls = ['/', ...navSections(appRoutes).flatMap((s) => [s.to, ...s.links.map((l) => l.to)])];

beforeAll(async () => {
  await setupI18n();
  await setLocale('en');
});

const KEY = /^(table|button|dialog|tooltip|common|demo|nav|auth)\.[a-z][A-Za-z0-9.]*$/;

const untranslatedKeys = (root: HTMLElement) => {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const found: string[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent?.trim() ?? '';
    if (KEY.test(text)) found.push(text);
  }
  return found;
};

const renderAt = (url: string) => {
  const router = createMemoryRouter(appRoutes as RouteObject[], { initialEntries: [url] });
  return render(
    <QueryClientProvider client={createTestQueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
};

describe('showcase pages', () => {
  it('has pages to check', () => {
    expect(urls.length).toBeGreaterThan(10);
  });

  it.each(urls)(
    '%s renders a heading and no missing translation key',
    { timeout: 10000 },
    async (url) => {
      const { container } = renderAt(url);

      // A page is a lazy chunk: under a loaded machine it can take longer than the 1s default.
      const headings = await screen.findAllByRole('heading', { level: 1 }, { timeout: 5000 });
      expect(headings.length).toBeGreaterThan(0);
      // A key that is not translated is shown as itself (`table.props.title`): look at each text
      // node on its own, so neighbouring table cells cannot run together into a false match.
      expect(untranslatedKeys(container)).toEqual([]);
    }
  );
});
