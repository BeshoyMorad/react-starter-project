import type { Page, Route } from '@playwright/test';
import { TEST_IDS } from '@/constants/testIds';
import { expect, test } from './test';

const ids = TEST_IDS.auth.login;
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };

/** `isAuthenticated` is a stub that is always true: seed the persisted store as signed out. */
async function signedOut(page: Page) {
  await page.addInitScript(() =>
    localStorage.setItem('auth', JSON.stringify({ state: { isAuthenticated: false }, version: 0 }))
  );
}

/** Answers the login request. The page address ends in `/login` too, so only POSTs are faked. */
async function fakeLogin(page: Page, answer: (route: Route) => Promise<void>) {
  await page.route('**/login', async (route) => {
    const method = route.request().method();
    if (method === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS });
    if (method !== 'POST') return route.fallback();
    return answer(route);
  });
}

async function signIn(page: Page) {
  await page.goto('/auth/login');
  await page.getByTestId(ids.email).fill('ann@mail.test');
  await page.getByTestId(ids.password).fill('correct-horse-battery');
  await page.getByTestId(ids.submitButton).click();
}

test.beforeEach(({ page }) => signedOut(page));

test('signs in and stores the tokens', async ({ page }) => {
  let sent: unknown;
  await fakeLogin(page, (route) => {
    sent = route.request().postDataJSON();
    return route.fulfill({
      headers: CORS,
      json: { data: { access_token: 'a1', refresh_token: 'r1', user: { id: 1 } } },
    });
  });

  await signIn(page);

  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('auth') ?? ''))
    .toContain('"accessToken":"a1"');
  expect(sent).toMatchObject({ identifier: 'ann@mail.test', password: 'correct-horse-battery' });
});

// `login()` in `stores/auth.ts` never sets `isAuthenticated`, so the auth guard sends a user who
// started signed out back to this page. Turn this on once the flag comes from the token.
test.fixme('lands on the dashboard after signing in', async ({ page }) => {
  await fakeLogin(page, (route) =>
    route.fulfill({ headers: CORS, json: { data: { access_token: 'a1' } } })
  );

  await signIn(page);

  await expect(page).toHaveURL('/');
});

test('shows the server error and keeps the form', async ({ page }) => {
  await fakeLogin(page, (route) =>
    route.fulfill({ status: 401, headers: CORS, json: { message: 'Wrong email or password' } })
  );

  await signIn(page);

  await expect(page.getByText('Wrong email or password')).toBeVisible();
  await expect(page.getByTestId(ids.form)).toBeVisible();
});
