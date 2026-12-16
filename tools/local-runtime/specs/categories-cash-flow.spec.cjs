const { test, expect } = require('@playwright/test');
// Legitimate captured auth required. API fixtures are test-only, no auth bypass/token injection.
const id = '11111111-1111-4111-8111-111111111111';
test('categories: owned filtering, category query and back selection', async ({ page }) => {
  const user = page.waitForResponse(response => new URL(response.url()).pathname.endsWith('/users/me') && response.ok()).then(response => response.json());
  await page.route('**/categories', async route => route.fulfill({ contentType: 'application/json', body: JSON.stringify([{ id, userId: (await user).id, name: 'دسته آزمون', nameEn: 'Test category', type: 'EXPENSE', isActive: true }]) }));
  const queries = [];
  await page.route('**/transactions?*', async route => { queries.push(Object.fromEntries(new URL(route.request().url()).searchParams)); await route.fulfill({ contentType: 'application/json', body: JSON.stringify({ data: [], page: 1, limit: 20, total: 0, totalPages: 0 }) }); });
  await page.goto('/money/categories');
  await expect(page.getByTestId(`category-${id}`)).toBeVisible();
  await page.getByRole('button', { name: 'هزینه', exact: true }).click();
  await page.getByRole('button', { name: 'تراکنش‌های دسته آزمون', exact: true }).click();
  await expect(page.getByTestId('transactions-list')).toBeVisible();
  expect(queries.at(-1).categoryId).toBe(id);
  await page.goBack(); // Browser history only; does not prove in-app PageHeader back.
  await expect(page.getByTestId(`category-${id}`)).toBeVisible();
  await expect(page).toHaveURL(/selected=11111111/);
});
test('cash flow: real query period, empty vs unavailable, no unsafe report requests', async ({ page }) => {
  const reports = []; const queries = [];
  page.on('request', request => { if (/\/reports\//.test(request.url())) reports.push(request.url()); });
  await page.route('**/transactions?*', async route => { queries.push(Object.fromEntries(new URL(route.request().url()).searchParams)); await route.fulfill({ contentType: 'application/json', body: JSON.stringify({ data: [], page: 1, limit: 20, total: 0, totalPages: 0 }) }); });
  await page.route('**/categories', route => route.fulfill({ contentType: 'application/json', body: '[]' }));
  await page.goto('/money/cash-flow');
  await expect(page.getByText('تراکنشی در این بازه ثبت نشده است', { exact: true })).toBeVisible();
  await expect(page.getByTestId('cash-flow-financial-unavailable')).toContainText('در دسترس نیست');
  await page.getByRole('button', { name: 'ماه شمسی قبل', exact: true }).click();
  await expect.poll(() => queries.length).toBeGreaterThan(1);
  expect(queries.at(-1).fromDate).toBeTruthy(); expect(queries.at(-1).toDate).toBeTruthy();
  const applied = queries.at(-1);
  await page.getByRole('button', { name: 'تراکنش‌های درآمد این بازه', exact: true }).click();
  await expect(page.getByTestId('transactions-list')).toBeVisible();
  expect(queries.at(-1).type).toBe('INCOME');
  expect(queries.at(-1).fromDate).toBe(applied.fromDate); expect(queries.at(-1).toDate).toBe(applied.toDate);
  expect(reports).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
});
test('categories: failed read stays error and retry recovers empty', async ({ page }) => {
  let fail = true;
  await page.route('**/categories', route => route.fulfill({ status: fail ? 503 : 200, contentType: 'application/json', body: fail ? '{}' : '[]' }));
  await page.goto('/money/categories');
  await expect(page.getByText('دریافت داده‌ها ممکن نشد', { exact: true })).toBeVisible(); fail = false;
  await page.getByRole('button', { name: 'تلاش دوباره', exact: true }).click();
  await expect(page.getByText('دسته‌ای در این فهرست نیست', { exact: true }).first()).toBeVisible();
});
