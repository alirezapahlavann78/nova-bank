import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import ts from "typescript";
const require = createRequire(import.meta.url);
const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
const url = (source) => `data:text/javascript;base64,${Buffer.from(source).toString("base64")}`;
const emit = (source) =>
  ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
const accountUrl = url(emit(read("utils/accountsCards.ts")));
const homeUrl = url(emit(read("utils/homeFinance.ts")));
const txUrl = url(
  emit(read("utils/transactions.ts"))
    .replaceAll('"zod"', JSON.stringify(pathToFileURL(require.resolve("zod")).href))
    .replaceAll('"./accountsCards"', JSON.stringify(accountUrl))
    .replaceAll('"./homeFinance"', JSON.stringify(homeUrl))
);
const model = await import(
  url(
    emit(read("utils/categoriesCashFlow.ts"))
      .replaceAll('"./accountsCards"', JSON.stringify(accountUrl))
      .replaceAll('"./transactions"', JSON.stringify(txUrl))
  )
);
const tx = await import(txUrl);
const owner = "test-owner";
const id = "11111111-1111-4111-8111-111111111111";
const other = "22222222-2222-4222-8222-222222222222";
const third = "33333333-3333-4333-8333-333333333333";
const row = {
  id,
  userId: owner,
  name: "خوراک",
  nameEn: "Food",
  type: "EXPENSE",
  icon: "restaurant-outline",
  isActive: true,
};
const now = new Date("2026-12-14T12:00:00Z");
test("categories enforce owner/UUID/duplicates; no generic system or foreign ownership assumptions", () => {
  assert.equal(model.parseOwnedCategories([row], owner)[0].name, "خوراک");
  for (const raw of [
    null,
    {},
    [row, row],
    [{ ...row, userId: "foreign" }],
    [{ ...row, userId: null, isSystem: true }],
    [{ ...row, id: "../x" }],
  ])
    assert.throws(() => model.parseOwnedCategories(raw, owner));
  assert.deepEqual(model.parseOwnedCategories([], owner), []);
});
test("complete category list filtering separates income/expense/unknown without reclassification", () => {
  const rows = model.parseOwnedCategories(
    [row, { ...row, id: other, type: "INCOME" }, { ...row, id: third, type: "__proto__" }],
    owner
  );
  assert.deepEqual(
    model.filterCategories(rows, "EXPENSE").map((row) => row.id),
    [id]
  );
  assert.deepEqual(
    model.filterCategories(rows, "INCOME").map((row) => row.id),
    [other]
  );
  assert.equal(model.filterCategories(rows, "").length, 3);
  assert.equal(rows[2].type, null);
  assert.throws(() => model.filterCategories(rows, "TRANSFER"));
});
test("category totals/counts/percentages and raw sensitive fields never enter view model", () => {
  for (const amount of [0, null, "123", NaN, Infinity, -1, 1.2, 999]) {
    const category = model.parseOwnedCategories(
      [
        {
          ...row,
          amount,
          percentage: 100,
          transactionCount: 999,
          currency: "USD",
          accountNumber: "not-for-ui",
        },
      ],
      owner
    )[0];
    assert.deepEqual(
      Object.keys(category).sort(),
      ["id", "name", "nameEn", "type", "icon", "active"].sort()
    );
    assert.equal(JSON.stringify(category).includes("not-for-ui"), false);
  }
});
test("icons are allowlisted, missing names/status stay unknown; English names work", () => {
  const safe = model.parseOwnedCategories(
    [{ ...row, icon: "not-a-real-icon", name: null, isActive: null }],
    owner
  )[0];
  assert.equal(safe.icon, "grid-outline");
  assert.equal(safe.active, null);
  assert.equal(model.categoryName(safe, true), "Food");
  assert.equal(model.categoryName({ ...safe, nameEn: null }, true), "Unnamed category");
  assert.equal(model.categoryName({ ...safe, nameEn: null }, false), "دسته بدون نام");
});
test("current periods use Saturday week and Jalali month, all through Tehran today", () => {
  assert.deepEqual(model.cashPeriod("week", now), { from: "1405/09/21", to: "1405/09/23" });
  assert.deepEqual(model.cashPeriod("month", now), { from: "1405/09/01", to: "1405/09/23" });
  assert.deepEqual(model.cashPeriod("last-month", now), { from: "1405/08/01", to: "1405/08/30" });
  assert.deepEqual(model.cashPeriod("three-months", now), { from: "1405/07/01", to: "1405/09/23" });
});
test("Tehran midnight, Nowruz and leap-month boundaries are not UTC/Gregorian assumptions", () => {
  assert.equal(model.jalaliInput(new Date("2026-12-13T20:29:59Z")), "1405/09/22");
  assert.equal(model.jalaliInput(new Date("2026-12-13T20:30:00Z")), "1405/09/23");
  assert.deepEqual(model.cashPeriod("last-month", new Date("2026-03-21T12:00:00Z")), {
    from: "1404/12/01",
    to: "1404/12/29",
  });
  assert.deepEqual(model.cashPeriod("last-month", new Date("2025-03-21T12:00:00Z")), {
    from: "1403/12/01",
    to: "1403/12/30",
  });
});
test("custom range validates real Jalali days/order, normalizes Persian/Arabic digits", () => {
  assert.deepEqual(model.cashPeriod("custom", now, { from: "۱۴۰۵/۰۹/۰۱", to: "١٤٠٥/٠٩/٢٣" }), {
    from: "1405/09/01",
    to: "1405/09/23",
  });
  for (const range of [
    { from: "", to: "" },
    { from: "1405/12/30", to: "1405/12/30" },
    { from: "1405/09/24", to: "1405/09/23" },
    { from: "1401/01/01", to: "1401/02/01" },
  ])
    assert.throws(() => model.validatePeriod(range));
});
test("previous comparison is equal-length date navigation only, no money computed", () => {
  const range = { from: "1405/09/21", to: "1405/09/23" };
  assert.deepEqual(model.precedingPeriod(range), { from: "1405/09/18", to: "1405/09/20" });
  assert.deepEqual(Object.values(model.CASH_FLOW_CAPABILITIES), Array(6).fill(false));
});
test("navigation passes selected category and same applied dates into actual server query", () => {
  const range = model.cashPeriod("month", now);
  const route = model.filteredTransactionsRoute({
    ...tx.EMPTY_FILTERS,
    ...range,
    categoryId: id,
    type: "EXPENSE",
  });
  const params = Object.fromEntries(new URL(route, "https://test.invalid").searchParams);
  const filters = model.readTransactionRouteFilters(params);
  const query = new URLSearchParams(tx.transactionQuery(filters, 1));
  assert.equal(query.get("categoryId"), id);
  assert.equal(query.get("type"), "EXPENSE");
  assert.equal(query.get("fromDate"), "2026-11-21T20:30:00.000Z");
  assert.equal(query.get("toDate"), "2026-12-14T20:29:59.999Z");
  for (const params of [
    { categoryId: "../x" },
    { categoryId: [id] },
    { type: "UNKNOWN" },
    { from: ["1405/09/01"] },
  ])
    assert.throws(() => model.readTransactionRouteFilters(params));
});
test("activity count is server total, never sum of partial monetary page or mixed currencies", () => {
  const data = ["IRT", "USD", "EUR"].map((currency, i) => ({
    id: [id, other, third][i],
    userId: owner,
    type: "INCOME",
    amount: [null, 1.5, 123][i],
    accountId: id,
    account: { id, currency },
  }));
  const parsed = tx.parseTransactionPage(
    { data, total: 42, page: 1, limit: 20, totalPages: 3 },
    owner,
    1
  );
  assert.equal(parsed.total, 42);
  assert.equal(parsed.data.length, 3);
  assert.equal(parsed.data[0].amount, null);
  assert.equal(parsed.data[1].amount, null);
  assert.deepEqual(
    parsed.data.map((row) => row.currency),
    ["IRT", "USD", "EUR"]
  );
});
test("empty response is not partial/malformed envelope; malformed data never means zero", () => {
  assert.equal(
    tx.parseTransactionPage({ data: [], total: 0, page: 1, limit: 20, totalPages: 0 }, owner, 1)
      .total,
    0
  );
  for (const raw of [
    null,
    { data: [] },
    { data: [], total: null, page: 1, limit: 20, totalPages: 0 },
  ])
    assert.throws(() => tx.parseTransactionPage(raw, owner, 1));
});
test("range presentation uses Persian Jalali digits and English Jalali alternative", () => {
  const range = model.cashPeriod("month", now);
  assert.match(model.displayPeriod(range), /۱۴۰۵/);
  assert.match(model.displayPeriod(range, true), /1405/);
  assert.equal(model.displayPeriod(range).includes("2026"), false);
});
const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
test("shared read lifecycle supports loading/error/retry and cancelled period delivery", async () => {
  const states = [];
  tx.requestTransaction(
    async () => {
      throw new Error("private");
    },
    (raw) => raw,
    (state) => states.push(state)
  );
  await tick();
  assert.deepEqual(
    states.map((state) => state.status),
    ["loading", "error"]
  );
  tx.requestTransaction(
    async () => [],
    (raw) => model.parseOwnedCategories(raw, owner),
    (state) => states.push(state)
  );
  await tick();
  assert.equal(states.at(-1).status, "ready");
  assert.deepEqual(states.at(-1).data, []);
  let release;
  const old = [];
  const cancel = tx.requestTransaction(
    () =>
      new Promise((resolve) => {
        release = resolve;
      }),
    (raw) => raw,
    (state) => old.push(state)
  );
  cancel();
  release("old period");
  await tick();
  assert.deepEqual(old, [{ status: "loading" }]);
});
test("source uses canonical UI, selected category URL retention, honest cash-flow fallback", () => {
  const categories = read("components/features/categoriesCashFlow/CategoriesScreen.tsx");
  assert.match(categories, /setParams\(\{ selected: row.id \}\)/);
  assert.match(categories, /filteredTransactionsRoute/);
  const cash = read("components/features/categoriesCashFlow/CashFlowScreen.tsx");
  assert.doesNotMatch(cash, /<MoneyAmount|\.reduce\(/);
  assert.match(cash, /count === 0/);
  assert.match(cash, /Partial data/);
  const ui = read("components/features/categoriesCashFlow/MoneyInsightsUI.tsx");
  for (const name of [
    "NovaPage",
    "PageHeader",
    "LoadingState",
    "Skeleton",
    "ErrorState",
    "EmptyState",
  ])
    assert.match(ui, new RegExp(`<${name}`));
  assert.match(ui, /dir: english/);
  assert.doesNotMatch(read("services/categoriesCashFlow.ts"), /\/reports\//);
  assert.match(read("app/money/transactions.tsx"), /readTransactionRouteFilters/);
  assert.match(
    read("components/features/transactions/TransactionList.tsx"),
    /\.\.\.initialFilters/
  );
});

test("URL-backed Cash Flow selection preserves exact applied period on return", () => {
  const range = model.cashPeriod("last-month", now);
  assert.deepEqual(
    model.readCashSelection({ period: "last-month", ...range }, new Date("2027-01-14T12:00:00Z")),
    { period: "last-month", range }
  );
  for (const params of [
    { period: "future" },
    { period: ["month"] },
    { from: ["1405/01/01"], to: "1405/02/01" },
    { period: "custom" },
  ])
    assert.throws(() => model.readCashSelection(params, now));
});
