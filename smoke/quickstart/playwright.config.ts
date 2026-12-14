import { defineConfig } from '@playwright/test';

// Pass/fail check for the weekly agent-driven quickstart smoke run
// (.github/workflows/quickstart-smoke.yml). It runs AFTER the agent has finished, against the
// Umbraco site the agent built, so the result never depends on the agent's own report.
const SMOKE_URL = process.env.SMOKE_URL;
if (!SMOKE_URL) {
  throw new Error('SMOKE_URL is required (base URL of the Umbraco site the agent built)');
}

export default defineConfig({
  testDir: '.',
  timeout: 120_000,
  retries: 1, // first backoffice load after boot can be slow
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  use: {
    baseURL: SMOKE_URL,
    ignoreHTTPSErrors: true,
    screenshot: 'on',
    trace: 'retain-on-failure',
  },
});
