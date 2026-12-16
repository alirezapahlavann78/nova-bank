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
const modelUrl = url(
  emit(read("utils/transactions.ts"))
    .replaceAll('"zod"', JSON.stringify(pathToFileURL(require.resolve("zod")).href))
    .replaceAll('"./accountsCards"', JSON.stringify(accountUrl))
    .replaceAll('"./homeFinance"', JSON.stringify(homeUrl))
);
const m = await import(modelUrl);
const owner = "test-owner";
const id = "11111111-1111-4111-8111-111111111111",
  accountId = "22222222-2222-4222-8222-222222222222",
  categoryId = "33333333-3333-4333-8333-333333333333";
const row = {
  id,
  userId: owner,
  accountId,
  categoryId,
  amount: 123,
  type: "INCOME",
  description: "شرح",
  transactionDate: "2026-12-14T12:00:00Z",
  createdAt: "2026-12-14T12:00:00Z",
  updatedAt: "2026-12-14T12:00:00Z",
  account: { id: accountId, name: "حساب", currency: "IRT", accountNumber: "secret-account-number" },
  category: { id: categoryId, name: "untrusted-category-label" },
};
const record = (extra) => m.parseTransaction({ ...row, ...extra }, owner);
const envelope = (data = [row], page = 1, total = 21) => ({
  data,
  page,
  limit: 20,
  total,
  totalPages: Math.ceil(total / 20),
});
test("owned sanitized detail rejects malformed/foreign IDs and unexpected response identity", () => {
  assert.equal(record().id, id);
  assert.throws(() => m.parseTransaction(row, "foreign"));
  assert.throws(() => m.parseTransaction(row, owner, accountId));
  assert.throws(() => record({ id: "../x" }));
  const result = JSON.stringify(record());
  assert.equal(result.includes("secret-account-number"), false);
  assert.equal(result.includes("untrusted-category-label"), false);
  assert.equal(Object.hasOwn(record(), "userId"), false);
});
test("amounts preserve null/unsafe/fractional and original negative sign without coercion", () => {
  for (const amount of [
    null,
    undefined,
    "",
    "123",
    NaN,
    Infinity,
    1.2,
    Number.MAX_SAFE_INTEGER + 1,
  ]) {
    assert.equal(record({ amount }).amount, null);
    assert.equal(m.displayTransactionAmount(record({ amount })), "مبلغ در دسترس نیست");
  }
  assert.equal(record({ amount: 0 }).amount, 0);
  assert.equal(record({ amount: -123 }).amount, -123);
  assert.match(m.displayTransactionAmount(record({ amount: -123, type: "EXPENSE" })), /۱۲۳/);
  assert.equal(
    m.displayTransactionAmount(record({ amount: -123, type: "EXPENSE" })).startsWith("−-"),
    false
  );
});
test("income/expense signs and transfers/unknown types never imply settlement or conversion", () => {
  assert.match(m.displayTransactionAmount(record()), /^\+۱۲۳ تومان$/);
  assert.match(m.displayTransactionAmount(record({ type: "EXPENSE" })), /^−۱۲۳ تومان$/);
  assert.equal(m.displayTransactionAmount(record({ type: "TRANSFER" })), "۱۲۳ تومان");
  for (const type of ["__proto__", "SETTLED", "", null]) {
    assert.equal(record({ type }).type, null);
    assert.equal(m.displayTransactionAmount(record({ type })), "۱۲۳ تومان");
  }
  for (const [currency, label] of [
    ["USD", "دلار آمریکا"],
    ["EUR", "یورو"],
  ])
    assert.match(
      m.displayTransactionAmount(record({ account: { id: accountId, currency } })),
      new RegExp(label)
    );
  for (const account of [{ id, currency: "IRT" }, { id: accountId, currency: "unknown" }, null])
    assert.equal(m.displayTransactionAmount(record({ account })), "مبلغ در دسترس نیست");
});
test("page envelope validates requested page/limit/count/duplicates/owner, empty is success", () => {
  assert.equal(m.parseTransactionPage(envelope(), owner, 1).totalPages, 2);
  assert.deepEqual(m.parseTransactionPage(envelope([], 1, 0), owner, 1).data, []);
  for (const invalid of [
    { ...envelope(), page: 2 },
    { ...envelope(), limit: 5 },
    { ...envelope(), total: -1 },
    { ...envelope(), totalPages: 99 },
    envelope([row, row]),
    envelope([{ ...row, userId: "foreign" }]),
    envelope(Array(21).fill(row)),
  ])
    assert.throws(() => m.parseTransactionPage(invalid, owner, 1));
});
test("server query supports only real filters, exact page and type, validated identifiers", () => {
  const query = new URLSearchParams(
    m.transactionQuery({ ...m.EMPTY_FILTERS, accountId, categoryId, type: "TRANSFER" }, 2)
  );
  assert.deepEqual(Object.fromEntries(query), {
    page: "2",
    limit: "20",
    type: "TRANSFER",
    accountId,
    categoryId,
  });
  for (const page of [0, -1, 1.5, NaN])
    assert.throws(() => m.transactionQuery(m.EMPTY_FILTERS, page));
  for (const filter of [{ type: "SETTLED" }, { accountId: "../x" }, { categoryId: "bad" }])
    assert.throws(() => m.transactionQuery({ ...m.EMPTY_FILTERS, ...filter }, 1));
  assert.equal(query.has("search"), false);
  assert.equal(query.has("status"), false);
});
test("Jalali filter validates leap dates/ranges and uses inclusive Tehran boundaries", () => {
  assert.equal(m.jalaliBoundary("۱۴۰۵/۰۹/۲۳"), "2026-12-13T20:30:00.000Z");
  assert.equal(m.jalaliBoundary("١٤٠٥/٠٩/٢٣", true), "2026-12-14T20:29:59.999Z");
  for (const date of [
    "1405/13/01",
    "1405/07/31",
    "1405/12/30",
    "1401/01/01",
    "2026-12-14",
    "1405/00/01",
  ])
    assert.throws(() => m.jalaliBoundary(date));
  assert.throws(() =>
    m.transactionQuery({ ...m.EMPTY_FILTERS, from: "1405/09/24", to: "1405/09/23" }, 1)
  );
  const query = new URLSearchParams(
    m.transactionQuery({ ...m.EMPTY_FILTERS, from: "۱۴۰۵/۰۹/۲۳", to: "۱۴۰۵/۰۹/۲۳" }, 1)
  );
  assert.equal(query.get("fromDate"), "2026-12-13T20:30:00.000Z");
  assert.equal(query.get("toDate"), "2026-12-14T20:29:59.999Z");
});
test("date grouping is adjacent/presentation only and never changes record order", () => {
  const rows = [
    record(),
    record({ id: accountId }),
    record({ id: categoryId, transactionDate: null }),
  ];
  const groups = m.groupTransactions(rows);
  assert.equal(groups.length, 2);
  assert.match(groups[0].label, /۱۴۰۵/);
  assert.equal(groups[1].label, "تاریخ در دسترس نیست");
  assert.deepEqual(
    groups.flatMap((group) => group.rows),
    rows
  );
});
test("categories fail closed on foreign owners; nested metadata never trusted", () => {
  assert.deepEqual(m.parseCategories([{ id: categoryId, userId: owner, name: "دسته" }], owner), [
    { id: categoryId, name: "دسته" },
  ]);
  assert.throws(() => m.parseCategories([{ id: categoryId, userId: "foreign" }], owner));
  assert.equal(Object.hasOwn(record(), "category"), false);
});
test("description Zod payload forbids financial edits and validates max length", () => {
  assert.deepEqual(m.transactionDescriptionSchema.parse({ description: " شرح " }), {
    description: "شرح",
  });
  for (const input of [
    { description: "x".repeat(501) },
    { description: "x", amount: 1 },
    { description: "x", transactionDate: row.transactionDate },
    { description: null },
  ])
    assert.equal(m.transactionDescriptionSchema.safeParse(input).success, false);
});
const tick = () => new Promise((resolve) => setTimeout(resolve, 0));
test("read lifecycle loading/ready empty/error/retry, no raw exceptions", async () => {
  const states = [];
  m.requestTransaction(
    async () => envelope([], 1, 0),
    (raw) => m.parseTransactionPage(raw, owner, 1),
    (state) => states.push(state)
  );
  await tick();
  assert.deepEqual(
    states.map((state) => state.status),
    ["loading", "ready"]
  );
  assert.deepEqual(states.at(-1).data.data, []);
  m.requestTransaction(
    async () => {
      throw new Error("private-server-message");
    },
    (raw) => raw,
    (state) => states.push(state)
  );
  await tick();
  assert.equal(states.at(-1).status, "error");
  assert.equal(JSON.stringify(states).includes("private-server-message"), false);
  m.requestTransaction(
    async () => envelope(),
    (raw) => m.parseTransactionPage(raw, owner, 1),
    (state) => states.push(state)
  );
  await tick();
  assert.equal(states.at(-1).status, "ready");
});
test("cancelled filter/page/session reads cannot replace current data; timeout ignores late result", async () => {
  const states = [];
  let finish;
  const cancel = m.requestTransaction(
    () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
    (raw) => raw,
    (state) => states.push(state)
  );
  cancel();
  finish("old-filter");
  await tick();
  assert.deepEqual(states, [{ status: "loading" }]);
  const timed = [];
  let late;
  m.requestTransaction(
    () =>
      new Promise((resolve) => {
        late = resolve;
      }),
    (raw) => raw,
    (state) => timed.push(state),
    5
  );
  await new Promise((resolve) => setTimeout(resolve, 10));
  late("late-page");
  await tick();
  assert.deepEqual(
    timed.map((state) => state.status),
    ["loading", "error"]
  );
});
test("actual transport sends authenticated supported queries and only description PATCH", async () => {
  const apiUrl = url(emit(read("services/api.ts")));
  const service = await import(
    url(
      emit(read("services/transactions.ts"))
        .replaceAll('"./api"', JSON.stringify(apiUrl))
        .replaceAll('"../utils/accountsCards"', JSON.stringify(accountUrl))
        .replaceAll('"../utils/transactions"', JSON.stringify(modelUrl))
    )
  );
  const previous = globalThis.fetch,
    base = process.env.EXPO_PUBLIC_API_URL;
  const calls = [];
  process.env.EXPO_PUBLIC_API_URL = "https://test.invalid/api/v1";
  globalThis.fetch = async (endpoint, options) => {
    calls.push({ endpoint, options });
    return { ok: true, status: 200, json: async () => row };
  };
  try {
    await service.getTransactionPage("test-token", m.EMPTY_FILTERS, 1);
    await service.getTransaction("test-token", id);
    await service.editTransactionDescription("test-token", id, "شرح");
    await service.getTransactionCategories("test-token");
    assert.deepEqual(
      calls.map((call) => call.options.method),
      ["GET", "GET", "PATCH", "GET"]
    );
    assert.equal(
      calls.every((call) => call.options.headers.Authorization === "Bearer test-token"),
      true
    );
    assert.deepEqual(JSON.parse(calls[2].options.body), { description: "شرح" });
    assert.throws(() => service.getTransaction("test-token", "../x"));
  } finally {
    globalThis.fetch = previous;
    if (base === undefined) delete process.env.EXPO_PUBLIC_API_URL;
    else process.env.EXPO_PUBLIC_API_URL = base;
  }
});
test("list/detail states, page reset, explicit limitations and confirmation wired in source", () => {
  const list = read("components/features/transactions/TransactionList.tsx");
  const detail = read("components/features/transactions/TransactionDetail.tsx");
  const ui = read("components/features/transactions/TransactionUI.tsx");
  assert.match(list, /setFilters\(\{ \.\.\.draft \}\);\s*setPage\(1\)/);
  assert.match(list, /groupTransactions\(result.data\)/);
  assert.match(list, /page >= result.totalPages/);
  for (const state of ["LoadingState", "Skeleton", "ErrorState", "EmptyState"])
    assert.match(ui, new RegExp(`<${state}`));
  assert.match(detail, /<ConfirmationSheet/);
  assert.match(detail, /parseTransaction\(raw, owner, record.id\)/);
  assert.match(read("hooks/useTransactions.ts"), /result\?\.identity === identity/);
  assert.match(read("app/money/transactions/[id].tsx"), /typeof id === "string"/);
  assert.doesNotMatch(read("services/transactions.ts"), /postWithAuth|deleteWithAuth/);
  assert.doesNotMatch(list, /\.filter\(.*description|searchText|statusFilter/);
});

test("invalid calendar timestamps are unavailable rather than normalized to a false date", () => {
  for (const transactionDate of [null, "2026-02-31T12:00:00Z", "bad-date", "2026-12-14"]) {
    assert.equal(record({ transactionDate }).date, null);
  }
});
test("metadata mutation gate serializes confirmation and locks uncertain failures", async () => {
  const { createMutationGate } = await import(accountUrl);
  const gate = createMutationGate();
  let finish;
  let calls = 0;
  const first = gate.run(() => {
    calls++;
    return new Promise((resolve) => {
      finish = resolve;
    });
  });
  assert.equal(
    await gate.run(async () => {
      calls++;
    }),
    "busy"
  );
  finish();
  assert.equal(await first, "success");
  assert.equal(calls, 1);
  assert.equal(
    await gate.run(async () => {
      throw new Error("private");
    }),
    "error"
  );
  assert.equal(
    await gate.run(async () => {
      calls++;
    }),
    "uncertain"
  );
  assert.equal(calls, 1);
});
