const { test, expect } = require('@playwright/test');
const tabs = [['خانه', '/home'], ['پول', '/money'], ['پرداخت', '/pay'], ['رشد', '/grow'], ['اعتبار', '/credit'], ['هوش مالی', '/ai']];
const mappings = [
  ['/dashboard', '/home'], ['/lending', '/credit'], ['/payments', '/pay/history'],
  ['/payments/new', '/pay/send'], ['/investments', '/grow/portfolio'],
  ['/analytics', '/money/reports'], ['/budgets', '/grow/budgets'], ['/goals', '/grow/goals'],
  ['/lending/loan/test-loan', '/credit/loans/test-loan'],
  ['/lending/loan/test-loan/pay', '/credit/loans/test-loan/pay'],
  ['/payments/test-payment', '/pay/history/test-payment'],
  ['/investments/asset/test-asset', '/grow/assets/test-asset'],
  ['/budgets/test-id', '/grow/budgets/test-id'], ['/goals/test-id', '/grow/goals/test-id'],
];
const pathIs = async (page, path) => expect.poll(() => new URL(page.url()).pathname).toBe(path);
// Deep-link navigation exercises browser-executed redirects, not SPA link interception.
// In-app client-router transitions and UI back controls still need manual evidence.
async function openLegacyLink(page, path) {
  await page.evaluate(path => {
    const anchor = document.createElement('a');
    anchor.href = path; anchor.textContent = 'Runtime acceptance navigation';
    anchor.id = 'runtime-acceptance-link'; document.body.appendChild(anchor);
  }, path);
  await page.locator('#runtime-acceptance-link').click();
}
test.beforeEach(async ({ page }) => {
  page.runtimeErrors = [];
  page.on('pageerror', error => page.runtimeErrors.push(error.message));
  page.on('console', msg => { if (msg.type() === 'error') page.runtimeErrors.push(msg.text()); });
  await page.goto('/home');
  await pathIs(page, '/home'); // fail, not skip, when auth/session/API is unavailable
  await expect(page.getByRole('tab')).toHaveCount(6);
});
test.afterEach(async ({ page }) => {
  expect(page.runtimeErrors, 'Browser console/page errors').toEqual([]);
});
test('all six tabs: selection, round trips, overflow and screenshots', async ({ page }, info) => {
  for (const [label, path] of tabs) {
    const tab = page.getByRole('tab', { name: label, exact: true });
    await expect(tab).toBeVisible(); await tab.click(); await pathIs(page, path);
    await expect(tab).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('tab', { selected: true })).toHaveCount(1);
    await expect(page.getByLabel('پروفایل', { exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBeTruthy();
    await page.screenshot({ path: info.outputPath(`${path.slice(1)}.png`), fullPage: true });
    const other = label === 'خانه' ? 'پول' : 'خانه';
    await page.getByRole('tab', { name: other, exact: true }).click();
    await tab.click(); await pathIs(page, path);
  }
});
for (const [label, path] of [['پروفایل', '/profile'], ['اعلان‌ها', '/notifications'], ['جست‌وجو', '/search']]) {
  test(`header ${path} and browser back from every tab`, async ({ page }) => {
    for (const [tabLabel, tabPath] of tabs) {
      await page.getByRole('tab', { name: tabLabel, exact: true }).click();
      await page.getByLabel(label, { exact: true }).click(); await pathIs(page, path);
      if (path === '/search') await expect(page.getByText('جست‌وجوی سراسری هنوز قرارداد تأییدشده‌ای در Backend ندارد.', { exact: true })).toBeVisible();
      await page.goBack(); await pathIs(page, tabPath);
    }
  });
}
for (const [legacy, canonical] of mappings) {
  test(`redirect ${legacy} preserves canonical path and back`, async ({ page }) => {
    await openLegacyLink(page, legacy); await pathIs(page, canonical);
    await page.waitForTimeout(1000); await pathIs(page, canonical);
    await page.goBack(); await pathIs(page, '/home');
  });
}
test('authenticated root and refresh preserve session', async ({ page }) => {
  await page.goto('/'); await pathIs(page, '/home');
  await page.reload(); await pathIs(page, '/home');
  await expect(page.getByRole('tab')).toHaveCount(6);
});
test('fresh unauthenticated context rejects protected route', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ storageState: { cookies: [], origins: [] } });
  try {
    const page = await context.newPage(); await page.goto(`${baseURL}/money`);
    await expect.poll(() => new URL(page.url()).pathname).toMatch(/\/login\/?$/);
  } finally { await context.close(); }
});
