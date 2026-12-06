import { describe, it, expect } from 'vitest';
import type { RouteObject } from 'react-router';
import { navSections, sectionLinks } from './navigation';

const routes: RouteObject[] = [
  {
    path: 'forms',
    handle: { title: 'Forms', sidebar: true, icon: 'hugeicons--input' },
    children: [
      { index: true },
      { path: 'text-input', handle: { title: 'Text Input', sidebar: true } },
      { path: 'hidden', handle: { title: 'Hidden' } },
    ],
  },
  { path: 'empty', handle: { title: 'Empty', sidebar: true }, children: [{ index: true }] },
  { path: 'login', handle: { title: 'Login' } },
];

describe('navSections', () => {
  it('builds a section per sidebar route, with its sidebar children as full URLs', () => {
    expect(navSections(routes)).toEqual([
      {
        title: 'Forms',
        icon: 'hugeicons--input',
        to: '/forms',
        links: [{ title: 'Text Input', to: '/forms/text-input' }],
      },
    ]);
  });

  it('lists a section under a base path', () => {
    expect(sectionLinks(routes[0]!, '/docs')).toEqual([
      { title: 'Text Input', to: '/docs/forms/text-input' },
    ]);
  });
});
