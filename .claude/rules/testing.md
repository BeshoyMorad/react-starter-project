---
paths:
  - "**/*.spec.ts"
  - "**/*.spec.tsx"
  - "**/tests/**"
  - "**/vitest.config.ts"
---

# Testing (Vitest)

- Unit tests are Vitest with jsdom and Testing Library. Name them `*.spec.ts` / `*.spec.tsx` and put them next to the code under test.
- `tests/setup.ts` exports the MSW `server`; `tests/render.tsx` exports `renderWithProviders` and `renderHookWithProviders`; `tests/hookHarness.ts` helps with data hooks.
- Find elements by test id: `screen.getByTestId(TEST_IDS.<group>.<key>)` (Testing Library is set to the `data-test-id` attribute). Prefer roles and labels (`getByRole`, `getByLabelText`) for everything else. Do not select by class.
- Mock HTTP with MSW handlers on the shared `server` (`server.use(http.get(...))`). Handlers reset after each test. Do not stub the API client.
- Render components with `renderWithProviders`; it installs TanStack Query and a memory router, with a fresh `QueryClient` per test.
- Run one file with `pnpm test:unit --run <file>`. Plain `vitest` starts watch mode, so always pass `--run`.
- Test behavior (what the user sees and does, callbacks, loading/empty/error states). No whole-component snapshots.
- Existing specs worth copying: `components/form/fields.spec.tsx`, `hooks/useDataTable.spec.ts`, `modules/auth/pages/Login.spec.tsx`, `modules/doc/docPages.spec.tsx`.
