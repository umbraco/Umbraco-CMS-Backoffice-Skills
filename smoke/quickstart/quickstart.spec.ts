import { test, expect } from '@playwright/test';

// The acceptance criteria the agent is given in prompt.md. Env overrides exist only so the
// check can be pointed at another extension when debugging it locally.
const EMAIL = process.env.SMOKE_EMAIL ?? 'admin@test.com';
const PASSWORD = process.env.SMOKE_PASSWORD ?? 'SecurePass1234';
const PATHNAME = process.env.SMOKE_PATHNAME ?? 'smoke-test';
const TAB_LABEL = process.env.SMOKE_TAB_LABEL ?? 'Smoke';
const GREETING = new RegExp(process.env.SMOKE_GREETING ?? 'Hello, Administrator!');
const BUTTON = process.env.SMOKE_BUTTON ?? 'Notify';
const NOTIFICATION = process.env.SMOKE_NOTIFICATION ?? 'Smoke test passed';

test('agent-built dashboard renders and raises a notification', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (e) => pageErrors.push(e.message));

  await page.goto('/umbraco');
  await page.locator('input[name="username"]').fill(EMAIL);
  await page.locator('input[name="password"]').fill(PASSWORD);
  await page.getByRole('button', { name: 'Login' }).click();
  await expect(page).toHaveURL(/\/umbraco\/section\//, { timeout: 60_000 });

  await page.goto(`/umbraco/section/content/dashboard/${PATHNAME}`);

  await expect(page.getByText(TAB_LABEL, { exact: true }).first()).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText(GREETING)).toBeVisible();

  await page.getByRole('button', { name: BUTTON }).click();
  // The text appears twice: in the toast and in the aria-live region that announces it.
  await expect(page.getByText(NOTIFICATION).first()).toBeVisible();

  await page.screenshot({ path: 'test-results/smoke-dashboard.png', fullPage: true });
  expect(pageErrors, 'uncaught errors in the backoffice').toEqual([]);
});
