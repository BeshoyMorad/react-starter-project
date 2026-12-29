import { defineConfig, devices } from '@playwright/test';

const PORT = 5173;
const url = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [['html', { open: 'never' }]] : 'list',
  use: { baseURL: url, testIdAttribute: 'data-test-id', trace: 'on-first-retry' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `pnpm dev --port ${PORT} --strictPort`,
    url,
    reuseExistingServer: !process.env.CI,
    // Specs fake the API with `page.route`, so no real backend (or local `.env`) is needed.
    env: { VITE_API_BASE_URL: 'http://api.e2e.test' },
  },
});
