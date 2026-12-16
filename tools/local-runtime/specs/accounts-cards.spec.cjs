const { test, expect } = require('@playwright/test');
// Uses legitimate captured login from the existing runner; no financial fixtures.
// Authenticated CRUD and two-user isolation still require manual acceptance.
test('invalid account/card IDs fail closed without detail requests', async ({ page }) => {
  const requests = [];
  page.on('request', request => { if (/\/api\/v1\/(accounts|cards)\/bad-id/.test(request.url())) requests.push(request.url()); });
  for (const kind of ['accounts', 'cards']) {
    await page.goto(`/money/${kind}/bad-id`);
    await expect(page.getByText('شناسه مسیر معتبر نیست')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBeTruthy();
  }
  expect(requests).toEqual([]);
});
