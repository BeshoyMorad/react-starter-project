---
name: new-feature
description: Scaffold a new feature module under src/modules/<feature>/ (routes, page, service, hook, schema, locales, test ids). Use when asked to add a screen, section, or business feature.
---

# New feature module

Look at `src/modules/auth/` (service, schema, hook, page, routes) first and mirror it. Reuse before you write: check `src/components/`, `src/hooks/`, and `src/utils/`.

1. **Layout.** Create only the folders you need under `src/modules/<feature>/`: `<feature>.routes.tsx`, `pages/`, `components/`, `hooks/`, `services/index.ts`, `schemas/<name>.schema.ts`, `stores/`, `types.ts`.
2. **Paths and routes.** Add the feature's URLs to `paths` in `src/router/paths.ts`; `<feature>.routes.tsx` exports `RouteObject[]` with lazy pages (`lazy: page(() => import(...))`) and `handle.title`. Add the routes to `src/router/appRoutes.ts` (inside `AppLayout`, which carries `authGuard`) or to the route table in `src/router/index.tsx`.
3. **Data.** Use the `add-endpoint` skill for every API call.
4. **Page.** Wrap content in `PageWrapper` (`title`, `subtitle`, header buttons in `actions`). Lists use `Table`/`InfiniteScrollTable` with `useDataTable`/`useDataInfiniteScroll`. Forms follow the forms rule (react-hook-form + Yup, `Field.*`, `applyApiErrorToForm`).
5. **Text.** Use the `add-translation` skill for every string (en and ar).
6. **Test ids.** Add keys to `src/constants/testIds.ts` and pass `testId` (rendered as `data-test-id`) on interactive elements.
7. **Quality bar.** Every async view has loading, empty and error states (a failed request goes through `useApiErrorState` from `@/hooks`: field errors, alert or toast); native elements, labels and alt text (`.claude/rules/kit/accessibility-and-ux.md`); images and files through `Field.*Upload` + `useFormMedia` (`.claude/rules/kit/uploads.md`).
8. **Permissions.** Gate buttons with `can('resource.action')` and the route with a guard.
9. **Tests.** Add unit specs for hooks, services, and schemas, and an e2e happy path (`e2e/<feature>.spec.ts`) when the feature adds a page. Then run the `verify` skill.

Do not add anything to `src/modules/doc/`.
