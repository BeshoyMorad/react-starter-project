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
| `pnpm lint` / `pnpm lint:fix` | ESLint |
| `pnpm type-check` | Locale types, then `tsc` for the app and the config |
| `pnpm verify` | Format, lint with fixes and type-check in one go |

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
