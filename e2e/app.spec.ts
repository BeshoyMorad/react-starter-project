import { TEST_IDS } from '@/constants/testIds';
import { expect, test } from './test';

test('opens the dashboard', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle('Dashboard');
});

test('shows the not-found page for an unknown address and leads back home', async ({ page }) => {
  await page.goto('/no-such-page');
  const home = page.getByTestId(TEST_IDS.errorPage.action);
  await expect(home).toBeVisible();

  await home.click();

  await expect(page).toHaveURL('/');
});
