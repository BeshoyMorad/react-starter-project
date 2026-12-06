import type { ComponentType } from 'react';
import type { RouteObject } from 'react-router';
import { page } from '@/router/page';
import { DocPage } from './DocPage';
import type { DocPageContent } from './types';

export type PageModule = () => Promise<{ default: ComponentType }>;

/** A guide page from a content file that exports `DOC_CONTENT`: no page component needed. */
export const contentPage =
  (load: () => Promise<{ DOC_CONTENT: DocPageContent }>): PageModule =>
  async () => {
    const { DOC_CONTENT } = await load();
    return { default: () => <DocPage content={DOC_CONTENT} /> };
  };

interface DocSectionConfig {
  path: string;
  title: string;
  icon: string;
  /** The section's overview page (its index route). */
  overview: PageModule;
  pages: { path: string; title: string; load: PageModule }[];
}

/** A doc section's routes: an overview and its pages, all listed in the sidebar. */
export function docSection({ path, title, icon, overview, pages }: DocSectionConfig): RouteObject {
  return {
    path,
    handle: { title, icon, sidebar: true },
    children: [
      { index: true, lazy: page(overview) },
      ...pages.map((item) => ({
        path: item.path,
        lazy: page(item.load),
        handle: { title: item.title, sidebar: true },
      })),
    ],
  };
}
