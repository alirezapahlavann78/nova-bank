import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync, existsSync } from "node:fs";
import ts from "typescript";
const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
const emitted = ts.transpileModule(read("utils/homeFinance.ts"), {
  compilerOptions: { module: ts.ModuleKind.ESNext },
}).outputText;
const finance = await import(
  `data:text/javascript;base64,${Buffer.from(emitted).toString("base64")}`
);
const {
  parseAccounts,
  parseTransactions,
  parseGoals,
  parseLoans,
  formatHomeMoney,
  formatTransactionAmount,
  formatHomeDate,
  requestHomeResource,
  HOME_UNAVAILABLE,
} = finance;
const owner = "fixture-owner"; // test data only; never production API responses
const account = {
  id: "account",
  userId: owner,
  name: "حساب آزمایش",
  type: "BANK",
  balance: 123456,
  currency: "IRT",
  isActive: true,
};
const transaction = {
  id: "tx",
  userId: owner,
  type: "EXPENSE",
  amount: 1250,
  transactionDate: "2026-03-21T10:00:00Z",
  account: { currency: "IRT", name: "حساب آزمایش" },
};
const page = (data) => ({
  data,
  page: 1,
  limit: 5,
  total: data.length,
  totalPages: data.length ? 1 : 0,
});
const flush = () => new Promise((resolve) => setImmediate(resolve));

test("money formatting uses Persian digits with explicit Toman/Rial and no conversion", () => {
  assert.match(formatHomeMoney(123456, "IRT"), /۱۲۳٬۴۵۶ تومان/);
  assert.match(formatHomeMoney(123456, "IRR"), /۱۲۳٬۴۵۶ ریال/);
  assert.match(formatHomeMoney(20, "USD"), /۲۰ دلار آمریکا/);
  assert.match(formatHomeMoney(20, "EUR"), /۲۰ یورو/);
  assert.match(formatHomeMoney(0, "IRT"), /^۰ تومان$/);
  assert.match(formatHomeMoney(-10, "IRT"), /۱۰ تومان/);
});
test("null, undefined, unsafe, NaN, fractional and unknown currency never become zero/USD", () => {
  for (const value of [null, undefined, "", "100", 1.2, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1])
    assert.equal(formatHomeMoney(value, "IRT"), "مبلغ در دسترس نیست");
  for (const code of [null, "BTC", "", "__proto__"])
    assert.equal(formatHomeMoney(12, code), "مبلغ در دسترس نیست");
});
test("account fields retain missing values and currencies are never aggregated", () => {
  const rows = parseAccounts(
    [account, { ...account, id: "other", balance: null, currency: "USD", bank: null }],
    owner
  );
  assert.equal(rows[0].balance, 123456);
  assert.equal(rows[1].balance, null);
  assert.equal(rows[1].currency, "USD");
  assert.equal(rows[1].bank, null);
  assert.equal(Object.hasOwn(rows[0], "totalBalance"), false);
  assert.equal(parseAccounts([{ ...account, balance: "3" }], owner)[0].balance, null);
});
test("every fetched domain fails closed on malformed identities/owner mismatch", () => {
  for (const parse of [parseAccounts, parseGoals, parseLoans]) {
    assert.throws(() => parse([account], "other-user"));
    assert.throws(() => parse([{ ...account, userId: null }], owner));
    assert.throws(() => parse([{ ...account, id: "" }], owner));
    assert.throws(() => parse([account, account], owner));
    assert.throws(() => parse({}, owner));
    assert.deepEqual(parse([], owner), []);
  }
  assert.throws(() => parseTransactions(page([transaction]), "other-user"));
});
test("transaction income/expense/transfer signs do not double-sign stored amounts", () => {
  for (const [type, sign] of [
    ["INCOME", "+"],
    ["EXPENSE", "−"],
    ["TRANSFER", "۱"],
  ]) {
    const row = parseTransactions(page([{ ...transaction, type }]), owner)[0];
    assert.equal(formatTransactionAmount(row).startsWith(sign), true);
  }
  for (const amount of [-1250, null, 2.4])
    assert.equal(
      formatTransactionAmount(parseTransactions(page([{ ...transaction, amount }]), owner)[0]),
      "مبلغ در دسترس نیست"
    );
  assert.equal(
    formatTransactionAmount(
      parseTransactions(page([{ ...transaction, type: "UNKNOWN" }]), owner)[0]
    ),
    "مبلغ در دسترس نیست"
  );
  assert.equal(
    formatTransactionAmount(parseTransactions(page([{ ...transaction, account: null }]), owner)[0]),
    "مبلغ در دسترس نیست"
  );
});
test("recent page is bounded and never interpreted as all-period cash flow", () => {
  assert.throws(() => parseTransactions([], owner));
  assert.throws(() => parseTransactions({ ...page([]), page: 2 }, owner));
  assert.throws(() => parseTransactions({ ...page([]), limit: 100 }, owner));
  assert.throws(() => parseTransactions({ ...page([transaction]), total: 0 }, owner));
  const tooMany = Array.from({ length: 6 }, (_, i) => ({ ...transaction, id: `tx-${i}` }));
  assert.throws(() => parseTransactions(page(tooMany), owner));
});
test("goals use only supplied progress, null is not zero, loans need only list fields", () => {
  const goal = {
    id: "g",
    userId: owner,
    currentAmount: 10,
    targetAmount: 20,
    percentageComplete: 50,
    currency: "IRT",
  };
  assert.equal(parseGoals([goal], owner)[0].percentage, 50);
  assert.equal(parseGoals([{ ...goal, percentageComplete: null }], owner)[0].percentage, null);
  assert.equal(parseGoals([{ ...goal, currentAmount: null }], owner)[0].percentage, null);
  const loan = parseLoans(
    [{ id: "l", userId: owner, remainingBalance: null, currency: "EUR", product: null }],
    owner
  )[0];
  assert.equal(loan.remaining, null);
  assert.equal(loan.name, null);
});
test("dates are Persian Jalali in Tehran, missing/invalid dates are unavailable", () => {
  const date = formatHomeDate("2026-03-21T10:00:00Z");
  assert.match(date, /۱۴۰۵/);
  assert.match(date, /فروردین/);
  assert.equal(formatHomeDate(null), "تاریخ در دسترس نیست");
  assert.equal(formatHomeDate("not-a-date"), "تاریخ در دسترس نیست");
  assert.equal(formatHomeDate("2026-03-21Tbad"), "تاریخ در دسترس نیست");
  assert.equal(formatHomeDate("2026-03-21T10:00:00"), "تاریخ در دسترس نیست");
});
test("no credentials/owner means unavailable without network", () => {
  for (const [token, user] of [
    [null, owner],
    ["token", null],
  ]) {
    const states = [];
    requestHomeResource(
      token,
      user,
      () => {
        throw new Error("unexpected");
      },
      parseAccounts,
      (state) => states.push(state)
    );
    assert.deepEqual(states, [{ status: "unavailable" }]);
  }
});
test("loading -> successful empty is distinct from error; freshness is fetch receipt", async () => {
  const states = [];
  requestHomeResource(
    "token",
    owner,
    async () => [],
    parseAccounts,
    (state) => states.push(state)
  );
  assert.deepEqual(states[0], { status: "loading" });
  await flush();
  assert.equal(states[1].status, "ready");
  assert.deepEqual(states[1].data, []);
  assert.ok(Date.parse(states[1].receivedAt));
});
test("one failure does not suppress other resources and retry recovers without raw errors", async () => {
  const bad = [],
    good = [];
  requestHomeResource(
    "token",
    owner,
    async () => {
      throw new Error("secret server detail");
    },
    parseAccounts,
    (state) => bad.push(state)
  );
  requestHomeResource(
    "token",
    owner,
    async () => page([transaction]),
    parseTransactions,
    (state) => good.push(state)
  );
  await flush();
  assert.deepEqual(bad.at(-1), { status: "error" });
  assert.equal(good.at(-1).status, "ready");
  requestHomeResource(
    "token",
    owner,
    async () => [account],
    parseAccounts,
    (state) => bad.push(state)
  );
  await flush();
  assert.equal(bad.at(-1).status, "ready");
  assert.equal(JSON.stringify(bad).includes("secret server detail"), false);
});
test("cleanup and session switch prevent late financial records being delivered", async () => {
  const states = [];
  let resolve;
  const cancel = requestHomeResource(
    "old-token",
    owner,
    () =>
      new Promise((done) => {
        resolve = done;
      }),
    parseAccounts,
    (state) => states.push(state)
  );
  cancel();
  resolve([account]);
  await flush();
  assert.deepEqual(states, [{ status: "loading" }]);
});
test("timeout ignores late data instead of showing stale balances", async () => {
  const states = [];
  let resolve;
  requestHomeResource(
    "token",
    owner,
    () =>
      new Promise((done) => {
        resolve = done;
      }),
    parseAccounts,
    (state) => states.push(state),
    5
  );
  await new Promise((done) => setTimeout(done, 20));
  resolve([account]);
  await flush();
  assert.deepEqual(states.at(-1), { status: "error" });
});
test("all unsupported sections have confirmed navigation and no speculative network calls", () => {
  assert.deepEqual(
    HOME_UNAVAILABLE.map((item) => item.id),
    ["cash-flow", "budgets", "wealth"]
  );
  for (const { route } of HOME_UNAVAILABLE) {
    const file =
      route === "/money/reports"
        ? "app/money/reports.tsx"
        : route === "/grow/budgets"
          ? "app/grow/budgets/index.tsx"
          : "app/grow/portfolio.tsx";
    assert.equal(existsSync(new URL(`../${file}`, import.meta.url)), true);
  }
  const loaders = read("services/homeDashboard.ts");
  assert.match(loaders, /\/transactions\?page=1&limit=5/);
  assert.doesNotMatch(
    loaders,
    /getReports|getBudgets|getPortfolio|getCreditScore|\/investments|\/reports|\/credit/
  );
});
test("section composition and state renderers reuse Nova components; no client monetary sums", () => {
  const section = read("components/features/home/HomeFinanceSection.tsx");
  for (const name of ["LoadingState", "ErrorState", "EmptyState", "Button", "SectionHeader"])
    assert.match(section, new RegExp(`<${name}`));
  assert.match(section, /onAction=\{retry\}/);
  assert.match(section, /state.data.length/);
  for (const [file, route] of [
    ["HomeAccountsSection", "/money/accounts"],
    ["HomeRecentTransactions", "/money/transactions"],
    ["HomeGoalsSection", "/grow/goals"],
    ["HomeCreditPreview", "/credit/loans"],
  ]) {
    const code = read(`components/features/home/${file}.tsx`);
    assert.match(code, new RegExp(`route="${route}"`));
    assert.match(code, /<MoneyAmount/);
    assert.doesNotMatch(code, /\.reduce\(/);
  }
  const hook = read("hooks/useHomeDashboard.ts");
  for (const key of ["accounts", "transactions", "goals", "loans"])
    assert.equal((hook.match(new RegExp(`homeDashboardLoaders.${key}`, "g")) ?? []).length, 1);
  assert.match(hook, /result.token === token && result.owner === owner/);
  const overview = read("components/features/home/HomeFinancialOverview.tsx");
  assert.match(overview, /data.every\(\(?account\)? => account.active === true\)/);
  assert.doesNotMatch(overview, /\.reduce\(/);
});

test("unexpected enum/prototype names normalize to unknown instead of renderable values", () => {
  assert.equal(parseAccounts([{ ...account, type: "__proto__" }], owner)[0].type, null);
  assert.equal(
    parseTransactions(page([{ ...transaction, type: "toString" }]), owner)[0].type,
    null
  );
  assert.equal(
    parseLoans([{ id: "l", userId: owner, status: "constructor" }], owner)[0].status,
    null
  );
});
