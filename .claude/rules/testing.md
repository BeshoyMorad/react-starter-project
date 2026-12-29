---
paths:
  - "**/*.spec.ts"
  - "**/*.spec.tsx"
  - "tests/**"
  - "e2e/**"
  - "vitest.config.ts"
  - "playwright.config.ts"
---

# Testing (Vitest and Playwright)

## Unit and component (Vitest, jsdom, MSW)

- `*.spec.ts` (`*.spec.tsx` for components) next to the code. Name tests as sentences about behavior ("shows an error when the API fails").
- `tests/setup.ts` exports `server`, `renderWithProviders` and `renderHookWithProviders`; `tests/hookHarness.ts` has `setupHook` and `serve`. Reuse them, never build a second harness. Setup unmounts what was rendered, resets MSW handlers, clears storage, and the config restores mocks and stubbed globals: do not repeat that in specs.
- MSW runs with `onUnhandledRequest: 'error'`, and setup fails the test even when the code swallows the error: every request a test triggers needs a handler on the shared `server`. Never stub axios or the API client.
- Select with `screen.getByTestId(TEST_IDS.<group>.<key>)`, or by role and label. Never by class, DOM path or translated text. No raw `[data-test-id=...]` strings in specs: an id the component builds from the `testId` you pass in (`` `${testId}-remove` ``) still goes through `screen.*ByTestId`.
- Wait with `vi.waitFor`, `flushPromises` or `nextTick`. Never `setTimeout` or a fixed sleep. To prove something did not happen, first wait for something that shows the work has run.
- Mock only the edges: the router, timers (`vi.useFakeTimers`), browser APIs. Never the code under test. Browser APIs jsdom lacks are stubbed once, in `tests/setup.ts`.
- Fresh `QueryClient` per test (the render helpers do this), and set the store state a test depends on. No shared state between tests, no dependence on test order.
- Test behavior: inputs, outputs, callbacks, loading, empty and error states. No snapshots, no private methods.
- After writing a test, break the code once, see the test fail, then restore it.
- Run one file: `pnpm test:unit --run <file>`. Plain `vitest` is watch mode and hangs. Coverage: `pnpm test:coverage`.

## E2E (Playwright)

- Files live in `e2e/*.spec.ts`. Happy paths only: sign-in, the main create, edit and delete flow, plus one error state each.
- Import `test` and `expect` from `./test`: it fails a test when the page throws.
- Select with `getByTestId` (the attribute is `data-test-id`). Assert with `await expect(locator)...`. Never `waitForTimeout`.
- Fake the API with `page.route`, unless the test is explicitly a smoke test against a real backend. Each test owns its data and depends on no other test.
- Run: `pnpm test:e2e`. Debug: `pnpm exec playwright test --ui` (opens a window: for people, not agents). Traces are saved on retry.
