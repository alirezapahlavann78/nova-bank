const { test, expect } = require('@playwright/test');

// Uses only a legitimate session captured by login.cjs and real API responses.
// This is additional Home coverage, not completion of the deferred Wave 2 gate.
test('Home foundation: real session, five contextual entry points and truthful availability', async ({ page }, info) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.goto('/home');
  await expect(page.getByTestId('home-foundation')).toBeVisible();
  await expect(page.getByTestId('home-welcome')).toContainText('به نوا خوش آمدید');
  await expect(page.getByTestId('home-financial-unavailable')).toContainText('به معنی صفر بودن موجودی یا نبود تراکنش نیست');
  for (const section of ['accounts', 'recent-transactions', 'goals', 'credit-preview', 'cash-flow-unavailable', 'budgets-unavailable', 'wealth-unavailable']) await expect(page.getByTestId(`home-${section}`)).toBeAttached();
  await expect(page.getByRole('tab')).toHaveCount(6);
  await expect(page.getByTestId('home-shortcuts').getByRole('button')).toHaveCount(5);
  await expect(page.getByTestId('home-loading')).toHaveCount(0, { timeout: 20000 });
  for (const route of ['money', 'pay', 'grow', 'credit', 'ai']) {
    await page.getByTestId(`home-shortcut-${route}`).click();
    await expect.poll(() => new URL(page.url()).pathname).toBe(`/${route}`);
    await page.getByRole('tab', { name: 'خانه', exact: true }).click();
    await expect(page.getByTestId('home-foundation')).toBeVisible();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBeTruthy();
  await page.screenshot({ path: info.outputPath('home-foundation.png'), fullPage: true });
  expect(errors).toEqual([]);
});
