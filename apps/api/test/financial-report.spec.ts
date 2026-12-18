import {
  aggregateReport,
  boundary,
  buildFinancialReport,
  jalaliDay,
  reportPeriod,
  reportQuerySchema,
  type FinancialRow,
} from "../src/reports/financial-report";
const query = {
  from: "1405/09/23",
  to: "1405/09/23",
  currency: "IRT" as const,
  granularity: "day" as const,
};
const row = (extra: Partial<FinancialRow> = {}): FinancialRow => ({
  id: "a",
  userId: "owner",
  type: "INCOME",
  amount: 100,
  transactionDate: new Date("2026-12-14T12:00:00Z"),
  account: { userId: "owner", currency: "IRT" },
  category: { id: "cat", userId: "owner", name: "نام", nameEn: "Name" },
  ...extra,
});
describe("currency-safe report domain", () => {
  it("separates currencies and excludes foreign transactions/accounts", () => {
    const result = buildFinancialReport(
      [
        row(),
        row({ amount: 500, account: { userId: "owner", currency: "USD" } }),
        row({ userId: "foreign" }),
        row({ account: { userId: "foreign", currency: "IRT" } }),
      ],
      "owner",
      query
    );
    expect(result.overview.income).toBe(100);
    expect(result.overview.count).toBe(1);
    expect(result.currency).toBe("IRT");
  });
  it("income, expense, net and transfers have explicit semantics", () => {
    const result = buildFinancialReport(
      [row(), row({ type: "EXPENSE", amount: 40 }), row({ type: "TRANSFER", amount: 900 })],
      "owner",
      query
    );
    expect(result.overview).toMatchObject({
      income: 100,
      expense: 40,
      net: 60,
      currency: "IRT",
      count: 3,
      status: "complete",
    });
  });
  it("empty is null, malformed amount is partial, not zero", () => {
    expect(buildFinancialReport([], "owner", query).overview).toMatchObject({
      status: "empty",
      income: null,
      expense: null,
      net: null,
    });
    for (const amount of [null, NaN, -1, 1.2, Number.MAX_SAFE_INTEGER + 1])
      expect(buildFinancialReport([row({ amount })], "owner", query).overview).toMatchObject({
        status: "partial",
        income: null,
        net: null,
      });
  });
  it("preserves actual zero and rejects overflow", () => {
    expect(buildFinancialReport([row({ amount: 0 })], "owner", query).overview.income).toBe(0);
    expect(() =>
      buildFinancialReport([row({ amount: Number.MAX_SAFE_INTEGER }), row()], "owner", query)
    ).toThrow();
  });
  it("anonymizes foreign category identity/name, still accounts for owned money", () => {
    const result = buildFinancialReport(
      [
        row({
          type: "EXPENSE",
          category: { id: "secret", userId: "foreign", name: "private", nameEn: "private" },
        }),
      ],
      "owner",
      query
    );
    expect(result.categories[0]).toMatchObject({ category: null, amount: 100, percentage: 100 });
    expect(JSON.stringify(result)).not.toContain("private");
    expect(JSON.stringify(result)).not.toContain("secret");
  });
  it("Tehran midnight and Jalali Nowruz/leap boundaries", () => {
    expect(new Date(boundary("1405/09/23")).toISOString()).toBe("2026-12-13T20:30:00.000Z");
    expect(jalaliDay(new Date("2026-12-13T20:29:59Z"))).toBe("1405/09/22");
    expect(jalaliDay(new Date("2026-03-21T12:00:00Z"))).toBe("1405/01/01");
    expect(() => boundary("1403/12/30")).not.toThrow();
    expect(() => boundary("1404/12/30")).toThrow();
  });
  it("daily/monthly buckets respect same range and deterministic order", () => {
    const q = { ...query, from: "1405/08/30", to: "1405/09/01", granularity: "month" as const };
    const result = aggregateReport(
      [
        row({ transactionDate: new Date("2026-11-21T20:29:59Z") }),
        row({ transactionDate: new Date("2026-11-21T20:30:00Z") }),
      ],
      "owner",
      q,
      q.from,
      q.to
    );
    expect(result.trend.map((x) => x.period)).toEqual(["1405/08", "1405/09"]);
    expect(result.trend.map((x) => x.income)).toEqual([100, 100]);
  });
  it("comparison uses equal-length preceding days and same currency", () => {
    const result = buildFinancialReport(
      [row(), row({ amount: 25, transactionDate: new Date("2026-12-13T12:00:00Z") })],
      "owner",
      query
    );
    expect(result.period.previous.from).toBe("1405/09/22");
    expect(result.comparison.previous.income).toBe(25);
    expect(result.comparison.netChange).toBe(75);
  });
  it("server query rejects pagination, arrays, unknown currencies and malformed ranges", () => {
    for (const params of [
      { ...query, currency: "IRR" },
      { ...query, page: "1" },
      { ...query, from: ["1405/09/01"] },
    ])
      expect(reportQuerySchema.safeParse(params).success).toBe(false);
    for (const q of [
      { ...query, from: "1405/09/24" },
      { ...query, to: "1407/01/01" },
      { ...query, from: "1405/13/01" },
    ])
      expect(() => reportPeriod(q)).toThrow();
  });
});
