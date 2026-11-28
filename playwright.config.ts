import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end tests against a running stack (UI + API + worker).
 *   E2E_BASE_URL=http://localhost:3000 npm run test:e2e        # dev servers
 *   E2E_BASE_URL=https://app.localhost npm run test:e2e         # docker-compose.yml stack
 * Locally the installed Chrome is used; in CI set PW_CHANNEL= (empty) after `npx playwright install chromium`.
 */
const channel = process.env.PW_CHANNEL ?? 'chrome';

export default defineConfig({
  testDir: './e2e',
  timeout: 120_000,
  expect: { timeout: 60_000 },
  fullyParallel: false,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: process.env.E2E_BASE_URL || 'http://localhost:3000',
    ignoreHTTPSErrors: true,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], ...(channel ? { channel } : {}) } },
    {
      name: 'mobile',
      use: { ...devices['Pixel 7'], ...(channel ? { channel } : {}) },
      grep: /@mobile/,
    },
  ],
});
