---
paths:
  - "src/router/**"
  - "src/modules/**/*.routes.tsx"
---

# Routing

- Paths are URL strings, kept in `paths` in `@/router/paths` (`paths.<module>.<route>`). Navigate with them (`navigate(paths.x)`, `<Link to={paths.x}>`), never with a literal. A path with a param is built with `generatePath(paths.x.detail, { id })` from `react-router`.
- Each module exports a `<feature>.routes.tsx` with `RouteObject[]`; app screens go in `src/router/appRoutes.ts`, others in the route table in `src/router/index.tsx`.
- Lazy-load every page: `lazy: page(() => import('./pages/Login'))`; the page is a default export.
- Guards are route loaders: app screens sit under `AppLayout` with `loader: (args) => authGuard(args)`, auth screens under `AuthLayout` with the guest guard. Call guards through an arrow function so they are read when a navigation runs, not while the module loads (see `router/importOrder.spec.ts`).
- Set `handle.title` on every route. The sidebar is built from `handle: { sidebar: true, icon }` on a section route and `handle.sidebar` on its children (`router/navigation.ts`).
- Error routes are `paths.errors.*`. The Axios client redirects to them on 403 and 500, so keep those paths. The no-internet page stays in the main bundle: it is shown when a chunk cannot be fetched.
