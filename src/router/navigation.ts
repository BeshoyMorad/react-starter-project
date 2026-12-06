import type { RouteObject } from 'react-router';

/** What a route can declare in its `handle`. */
export interface RouteHandle {
  /** The document title, and the link text in the sidebar and overview pages. */
  title?: string;
  /** Shown in the sidebar (a section with its links). */
  sidebar?: boolean;
  /** Icon class of a sidebar section. */
  icon?: string;
}

export interface NavLink {
  title: string;
  to: string;
}

export interface NavSection extends NavLink {
  icon?: string;
  links: NavLink[];
}

const handleOf = (route: RouteObject) => (route.handle ?? {}) as RouteHandle;

const join = (base: string, path = '') =>
  path.startsWith('/') ? path : `${base.replace(/\/$/, '')}/${path}`;

/** The links of one section: its children marked `sidebar`, as full URLs. */
export function sectionLinks(section: RouteObject, base = '/'): NavLink[] {
  const sectionPath = join(base, section.path);
  return (section.children ?? [])
    .filter((child) => handleOf(child).sidebar && handleOf(child).title)
    .map((child) => ({ title: handleOf(child).title ?? '', to: join(sectionPath, child.path) }));
}

/** Sidebar sections from route objects: every route marked `sidebar` that has sidebar children. */
export function navSections(routes: RouteObject[], base = '/'): NavSection[] {
  return routes
    .filter((route) => handleOf(route).sidebar)
    .map((route) => ({
      title: handleOf(route).title ?? '',
      icon: handleOf(route).icon,
      to: join(base, route.path),
      links: sectionLinks(route, base),
    }))
    .filter((section) => section.links.length > 0);
}
