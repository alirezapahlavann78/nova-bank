const { test, expect } = require("@playwright/test");

// Test-only API fixtures. Auth still requires a legitimate captured session and real
// refresh/profile endpoints. These fixtures are never imported by application code.
async function intercept(page, resolve) {
  await page.route("**/*", async (route) => {
    const request = route.request();
    if (!["fetch", "xhr"].includes(request.resourceType())) return route.continue();
    const path = new URL(request.url()).pathname;
    const key = ["accounts", "transactions", "goals", "loans"].find((key) =>
      path.endsWith(`/${key}`)
    );
    if (!key) return route.continue();
    const reply = await resolve(key);
    await route.fulfill({
      status: reply.status || 200,
      contentType: "application/json",
      body: JSON.stringify(reply.body),
    });
  });
}
const empty = (key) =>
  key === "transactions" ? { data: [], page: 1, limit: 5, total: 0, totalPages: 0 } : [];

test("command center: independent error/empty and targeted retry, unavailable contracts", async ({
  page,
}) => {
  let accountCalls = 0;
  await intercept(page, async (key) => {
    if (key === "accounts" && ++accountCalls === 1)
      return { status: 503, body: { message: "test-only outage" } };
    return { body: empty(key) };
  });
  await page.goto("/home");
  const accounts = page.getByTestId("home-accounts");
  await expect(accounts).toContainText("اطلاعات دریافت نشد");
  await expect(page.getByTestId("home-goals")).toContainText("رکوردی بازگردانده نشد");
  await accounts.getByRole("button", { name: "تلاش دوباره", exact: true }).click();
  await expect(accounts).toContainText("رکوردی بازگردانده نشد");
  expect(accountCalls).toBe(2);
  for (const id of ["cash-flow", "budgets", "wealth"])
    await expect(page.getByTestId(`home-${id}-unavailable`)).toContainText("در خانه در دسترس نیست");
});

test("command center: pending requests render loading, not zero or empty", async ({ page }) => {
  let release;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  await intercept(page, async (key) => {
    await gate;
    return { body: empty(key) };
  });
  try {
    await page.goto("/home");
    await expect(page.getByTestId("home-accounts")).toContainText("در حال دریافت داده‌ها");
    await expect(page.getByTestId("home-financial-overview")).toContainText(
      "تعداد حساب‌های فعال هنوز تأیید نشده است"
    );
  } finally {
    release();
  }
  await expect(page.getByTestId("home-accounts")).toContainText("رکوردی بازگردانده نشد");
});

test("command center: null amount/progress unavailable and no foreign-user rows", async ({
  page,
}) => {
  const identity = page
    .waitForResponse(
      (response) => new URL(response.url()).pathname.endsWith("/users/me") && response.ok()
    )
    .then((response) => response.json());
  await intercept(page, async (key) => {
    const user = await identity;
    if (key === "accounts")
      return {
        body: [
          {
            id: "test-only-account",
            userId: user.id,
            name: "Test fixture",
            type: "BANK",
            currency: "IRT",
            balance: null,
            isActive: true,
          },
        ],
      };
    if (key === "goals")
      return {
        body: [
          {
            id: "test-only-goal",
            userId: user.id,
            name: "Test fixture",
            currency: "IRT",
            currentAmount: null,
            targetAmount: null,
            percentageComplete: null,
          },
        ],
      };
    if (key === "loans")
      return {
        body: [
          {
            id: "foreign-record",
            userId: `${user.id}-different`,
            remainingBalance: 987654,
            currency: "IRT",
          },
        ],
      };
    return { body: empty(key) };
  });
  await page.goto("/home");
  await expect(page.getByTestId("home-accounts")).toContainText("مبلغ در دسترس نیست");
  await expect(page.getByTestId("home-goals")).toContainText("درصد پیشرفت در دسترس نیست");
  await expect(page.getByTestId("home-goals").getByRole("progressbar")).toHaveCount(0);
  await expect(page.getByTestId("home-credit-preview")).toContainText("اطلاعات دریافت نشد");
  await expect(page.getByTestId("home-credit-preview")).not.toContainText("۹۸۷");
});
