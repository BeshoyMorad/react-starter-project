# React starter

A React 19 + TypeScript + Vite starter with the same structure, conventions and shared pieces as the Vue starter: typed API layer, forms, data tables, i18n (English and Arabic, RTL), a documentation showcase of every component and hook, and rules for AI coding assistants.

Stack: React 19, Vite, Tailwind v4, shadcn/Radix, react-hook-form + Yup, TanStack Query and Table, Zustand, React Router, react-i18next, Axios, Vitest + Testing Library + MSW.

## Run it

```sh
pnpm install
pnpm dev            # http://localhost:5173, the showcase is the home page
```

| Script | What it does |
| --- | --- |
| `pnpm build` | Type-check and build for production |
| `pnpm test:unit` | Vitest (add `--run` for one pass) |
| `pnpm test:coverage` | Vitest with a coverage report (`coverage/`) |
| `pnpm test:e2e` | Playwright; first run `pnpm exec playwright install chromium` |
| `pnpm lint` / `pnpm lint:fix` | ESLint |
| `pnpm type-check` | Locale types, then `tsc` for the app and the config |
| `pnpm verify` | Read-only gate: Prettier check, ESLint, type-check, build, `pnpm audit` (high and critical) and a trivy scan. One line per step, exit 1 if any failed. `--fix` formats and fixes lint first, `--fast` skips build, audit and scan, `--only lint,build` picks steps |
| `pnpm format:check` / `pnpm audit:deps` / `pnpm scan` | Prettier check, `pnpm audit --audit-level high`, trivy (HIGH and CRITICAL vulnerabilities and secrets) |
| `pnpm analyze` | Production build, then opens `stats.html`, a treemap of the bundle |

### Checks and git hooks

`pnpm install` turns on the git hooks (husky):

- **pre-commit:** lint-staged on the staged files, then `pnpm type-check` and a trivy secret scan.
- **pre-push:** `pnpm verify`, then the unit tests (`pnpm test:unit --run`).

`verify` skips a step it cannot run (offline, trivy not installed, no such script) and lists it as skipped; a skip is not a pass. The scan needs trivy: `brew install trivy`. Bypass the hooks only on purpose, for example `HUSKY=0 git push`.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/components` | Shared components: `ui/` primitives, `form/` fields (`Field.*`), data tables, dialogs |
| `src/hooks` | `useDataTable`, `useDataInfiniteScroll`, `useFormMedia`, `useDarkTheme`... |
| `src/lib`, `src/utils` | API client, table and upload ports, Yup rules, formatters, permissions |
| `src/modules/<feature>` | One folder per feature: routes, pages, services, hooks, schemas, locales keys. `auth` is the worked example |
| `src/modules/doc` | The showcase: how to use each component, field and hook, with live examples |
| `.claude`, `AGENTS.md` | Rules and skills for Claude Code, Cursor, Codex and Gemini |

## The shared kit

The pieces in `components/`, `hooks/`, `lib/` and `utils/` that are not app code are the React side of [`@masarat-tech/kit`](https://www.npmjs.com/package/@masarat-tech/kit): `kit add` copies them into another project, and `kit update` brings that project to a newer version. This starter is the source of that kit, so change them here.
