# Project instructions

<!-- Shared by Codex, Gemini CLI, Cursor, and Claude Code (CLAUDE.md imports this file). Keep it tool-neutral and under 200 lines. -->

## Stack

React 19 SPA (Vite 8, `tsc`), TypeScript, Tailwind CSS v4 with Radix UI primitives (`radix-ui`), React Router, Zustand (`persist`), TanStack Query and React Table, react-hook-form + Yup, Axios, react-i18next (`en`, `ar`), sonner, Vitest + Testing Library + MSW. Package manager: pnpm.

## Commands

- Dev: `pnpm dev` · Typecheck: `pnpm type-check` · Lint: `pnpm lint` (`pnpm lint:fix`) · Format: `pnpm format`
- Unit: `pnpm test:unit --run <file>` · Coverage: `pnpm test:coverage` · E2E: `pnpm test:e2e` (Playwright, `e2e/`; first run `pnpm exec playwright install chromium`) · Locale types: `pnpm locales:types` (runs inside `type-check`)
- `pnpm verify`: format check, lint, type-check, build, dependency audit and trivy scan, all read-only. `--fix` formats and fixes lint first, `--fast` skips build, audit and scan. Also `pnpm audit:deps`, `pnpm scan`.
- Verify a change with lint on the changed files, typecheck, and the relevant spec only. Never run the full suite unless asked. `pnpm test:unit` alone starts watch mode and hangs, so always pass `--run`.
- **Done means verified.** Before you report a task finished, run `pnpm verify` once and report each step's result (passed, failed, skipped). Fix failures your change caused; report pre-existing ones instead of fixing them. A skipped step (offline, no trivy) is not a pass: say so.

## Architecture

- **Standard React SPA**, organized by technical concern. Feature code lives in `src/modules/<feature>/`; code used by two or more modules moves to `src/components/`, `src/hooks/`, `src/utils/`, `src/lib/`, or `src/stores/`.
- Vite SPA, not SSR: persisting through a Zustand `persist` store is correct here.
- `src/modules/doc/` is the component, form and hook showcase; do not add product features to it.

## Golden rule: reuse before you write

Before creating any component, hook, or util, search for an existing one (`src/components/ui`, `src/components/form`, `src/components/data-table`, `src/hooks/`, `src/utils/`, `src/lib/`). If one exists, use it. If you believe a new primitive is truly needed, say so and ask first.

## Where things live (don't search for these, use them)

- Query keys: per-module `src/modules/<module>/<module>.keys.ts` (`createQueryKeys`), merged in `src/lib/queryKeys.ts` (`queryKeys`) · Endpoints: `src/lib/api/endpoints.ts` (`apiRoute()`) · API client: `src/lib/api/client.ts` · Table fetch and backend contract: `src/lib/api/table.ts`, `configureTable` in `src/main.tsx`
- Test IDs: `src/constants/testIds.ts` · Env validation: `src/config/env.ts` · Query client: `src/lib/queryClient.ts` (the app's instance: `src/config/queryClient.ts`)
- Language setup: `setupI18n()` in `src/locales/index.ts` (messages, yup errors, formatter locale, toast titles) · Validation: `src/lib/yup/` · Errors: `src/utils/apiError.ts` · Toasts: `src/utils/toast.ts` (no setup)
- Formatters: `src/utils/format/` (import from `@/utils/format`) · Class merge: `cn()` from `@/utils`
- Stores: `src/stores/auth.ts` · Permissions: `can()` in `src/utils/permissions.ts` · Router: `src/router/index.tsx`, `src/router/appRoutes.ts`, `src/router/paths.ts`, `src/router/guards/`
- Design tokens: `src/css/token.css` · Shared components: exported from `src/components/index.ts`
- Translations: `src/locales/{en,ar}/<namespace>.json` · i18n wiring: `src/locales/index.ts`, `messages.ts`

## Non-negotiables (details in `.claude/rules/`)

- **RTL-first.** Logical Tailwind classes only (`ms-* me-* ps-* pe-* start-* end-* text-start text-end`). Never `ml- mr- pl- pr- left- right- text-left text-right`.
- **No hard-coded UI strings.** Every label goes in `en` and `ar` JSON, used through `t()`.
- **Registries, not literals.** Query keys from `queryKeys`, URLs from `apiRoute()`, test ids from `TEST_IDS` (`data-test-id`), colors from the token file, route names from `paths`.
- **Server state in TanStack Query, client state in Zustand.** Never copy API data into a store. No manual `try/catch` toasts.
- **One API contract.** Response types come from `src/types/api.ts` (`ApiResponse`, `Meta`, ...). A different backend means editing that file and fixing type-check, never a mapping layer.
- **One upload pipeline.** Forms use `Field.ImageUpload` / `Field.FileUpload` + `useFormMedia`; only `useUploadImage` talks to the backend for uploads.
- **Accessible and safe by default.** Native elements, labels and alt text, visible focus, loading/empty/error states, no `dangerouslySetInnerHTML` without sanitizing.
- **Forms bind by `name`.** `value` + `onValueChange` only for search/filter inputs and where the component must read or change the value.
- **Strict TypeScript.** No `any`, `interface` over `type`, `import type`, `@/` alias instead of `../`. Files under 300 lines.

## Path-scoped rules

Detailed rules live in `.claude/rules/`: `kit/` holds the rules about the shared kit pieces (the same text ships to projects that install them with `@masarat-tech/kit`), the others are about this app. Claude Code and Cursor (through the stubs in `.cursor/rules/`) load them by path automatically. Every other tool: before you edit files matching a glob below, read that rule file.

- `.claude/rules/api-contract.md`: `src/types/**`, `**/services/**/*.ts`, `**/hooks/**/*.ts`, `**/*.tsx`, `tests/**`
- `.claude/rules/data-fetching.md`: `**/services/**/*.ts`, `**/hooks/**/*.ts`, `**/api/**/*.ts`, `**/*.tsx`, `src/lib/queryKeys.ts`, `src/modules/*/*.keys.ts`
- `.claude/rules/forms-and-validation.md`: `**/schemas/**/*.ts`, `**/*.tsx`, `src/components/form/**`
- `.claude/rules/graphify.md`: always relevant
- `.claude/rules/i18n.md`: `src/locales/**`, `**/*.tsx`
- `.claude/rules/module-structure.md`: `src/modules/**`
- `.claude/rules/permissions.md`: `src/utils/permissions.ts`, `src/router/guards/**`, `**/*.tsx`
- `.claude/rules/project-conventions.md`: always relevant
- `.claude/rules/routing.md`: `src/router/**`, `src/modules/**/*.routes.tsx`
- `.claude/rules/security.md`: `**/*.tsx`, `**/*.ts`
- `.claude/rules/state-management.md`: `src/stores/**`, `**/stores/**`, `src/hooks/**`
- `.claude/rules/testing.md`: `**/*.spec.ts`, `**/*.spec.tsx`, `tests/**`, `e2e/**`, `vitest.config.ts`, `playwright.config.ts`
- `.claude/rules/uploads.md`: `**/*.tsx`, `src/hooks/**`, `src/components/form/**`, `**/schemas/**/*.ts`
- `.claude/rules/react-ui.md`: `**/*.tsx`
- `.claude/rules/kit/accessibility-and-ux.md`: `**/*.tsx`, `src/css/**`
- `.claude/rules/kit/api.md`: `**/*.ts`, `**/*.tsx`
- `.claude/rules/kit/components.md`: `**/*.tsx`
- `.claude/rules/kit/formatting.md`: `**/*.tsx`, `**/*.ts`
- `.claude/rules/kit/forms.md`: `**/*.tsx`, `**/schemas/**/*.ts`, `src/components/form/**`
- `.claude/rules/kit/overview.md`: always relevant
- `.claude/rules/kit/permissions.md`: `**/*.tsx`, `**/*.ts`
- `.claude/rules/kit/security.md`: `**/*.tsx`, `**/*.ts`
- `.claude/rules/kit/styling.md`: `src/css/**`, `**/*.tsx`
- `.claude/rules/kit/tables.md`: `**/*.tsx`, `**/hooks/**/*.ts`, `**/api/**/*.ts`
- `.claude/rules/kit/typescript.md`: `**/*.ts`, `**/*.tsx`
- `.claude/rules/kit/uploads.md`: `**/*.tsx`, `src/hooks/**`, `src/components/form/**`, `**/schemas/**/*.ts`

## Automated checks

- Hooks in `.claude/hooks/` (wired for Claude Code in `.claude/settings.json`, Gemini CLI in `.gemini/settings.json`, Codex in `.codex/hooks.json`, Cursor in `.cursor/hooks.json`): after each edit they run Prettier, RTL / convention / en-ar locale-parity checks, and ESLint on the file. Before edits they block lockfiles, `.env`, `*.generated.ts`, and build output. Before shell commands they block `vitest` without `--run`, force push, `--no-verify`, and `git reset --hard`. Fix what they report before moving on.
- Git hooks (husky, `.husky/`): `pre-commit` runs lint-staged, type-check and a trivy secret scan; `pre-push` runs `pnpm verify` and the unit tests. Never bypass them (`--no-verify`, `HUSKY=0`): fix what they report.
- No hooks in your tool? After editing, run `.claude/hooks/post-edit.sh <file>...` yourself and fix what it prints.

## Skills and subagents

- Skills (`fe-review`, `verify`, `add-endpoint`, `add-translation`, `new-feature`) are in `.claude/skills/`. Cursor reads that folder directly; Gemini CLI and Codex read it through the `.agents/skills` symlink. Their `SKILL.md` files are plain instructions: read and follow them if your tool does not load skills.
- Reviewer and test-writer subagent definitions: `.claude/agents/` (Claude Code), `.gemini/agents/` (Gemini CLI). Cursor reads `.claude/agents/` (its read-only `fe-reviewer` override is in `.cursor/agents/`). Without subagents, apply the checklist in `.claude/agents/fe-reviewer.md` yourself.

## Working style

- For anything touching more than 3 files, propose a plan first and wait for approval.
- Be concise. Show diffs, not whole files. Don't re-explain code I can read.
- Don't add dependencies, edit `package.json` scripts, or change `packageManager`/`engines` without asking.
- Never commit, push, or discard changes unless asked.
- For architecture or "where does X live" questions, if `graphify-out/GRAPH_REPORT.md` exists, read it before grepping the codebase.
