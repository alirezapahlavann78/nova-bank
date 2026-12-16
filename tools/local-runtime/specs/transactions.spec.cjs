const { test, expect } = require('@playwright/test');
// Requires legitimate captured auth; only transaction reads are intercepted. No token injection.
test('transactions: server filters, pagination reset, empty state and overflow', async ({ page }) => {
  const queries = [];
  await page.route('**/transactions?*', async route => {
    const query = Object.fromEntries(new URL(route.request().url()).searchParams);
    queries.push(query);
    await route.fulfill({ contentType: 'application/json', body: JSON.stringify({ data: [], page: Number(query.page), limit: 20, total: query.type ? 0 : 21, totalPages: query.type ? 0 : 2 }) });
  });
  await page.goto('/money/transactions');
  await expect(page.getByTestId('transactions-list')).toBeVisible();
  await page.getByRole('button', { name: 'صفحه بعد', exact: true }).click();
  await expect.poll(() => queries.at(-1)?.page).toBe('2');
  await page.getByRole('button', { name: 'نمایش فیلترها', exact: true }).click();
  await page.getByRole('button', { name: 'هزینه', exact: true }).click();
  await page.getByRole('button', { name: 'اعمال فیلترها', exact: true }).click();
  await expect.poll(() => queries.at(-1)?.type).toBe('EXPENSE');
  expect(queries.at(-1).page).toBe('1');
  await expect(page.getByText('تراکنشی با فیلترهای انتخاب‌شده یافت نشد', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'پاک‌کردن فیلترها', exact: true }).click();
  await expect.poll(() => queries.at(-1)?.type || '').toBe('');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
});
test('transactions: failed read is recoverable, not a successful empty page', async ({ page }) => {
  let fail = true;
  await page.route('**/transactions?*', route => route.fulfill({ status: fail ? 503 : 200, contentType: 'application/json', body: JSON.stringify(fail ? { message: 'test-only-outage' } : { data: [], page: 1, limit: 20, total: 0, totalPages: 0 }) }));
  await page.goto('/money/transactions');
  await expect(page.getByText('دریافت تراکنش ممکن نشد', { exact: true })).toBeVisible();
  fail = false;
  await page.getByRole('button', { name: 'تلاش دوباره', exact: true }).click();
  await expect(page.getByText('تراکنشی در این صفحه ثبت نشده است', { exact: true })).toBeVisible();
});
test('transactions: malformed dynamic ID is rejected without detail API call', async ({ page }) => {
  const calls = [];
  page.on('request', request => { if (/\/api\/v1\/transactions\/bad-id/.test(request.url())) calls.push(request.url()); });
  await page.goto('/money/transactions/bad-id');
  await expect(page.getByText('شناسه مسیر معتبر نیست', { exact: true })).toBeVisible();
  expect(calls).toEqual([]);
});
