import { z } from "zod";
export const currencies = ["IRT", "USD", "EUR"] as const;
export const reportQuerySchema = z
  .object({
    from: z.string(),
    to: z.string(),
    currency: z.enum(currencies),
    granularity: z.enum(["day", "month"]).default("day"),
  })
  .strict();
export type ReportQuery = z.infer<typeof reportQuerySchema>;
const dayMs = 86400000;
const calendar = new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: "Asia/Tehran",
});
export function jalaliDay(date: Date): string {
  const parts = calendar.formatToParts(date);
  return ["year", "month", "day"]
    .map((key) => parts.find((part) => part.type === key)!.value.padStart(2, "0"))
    .join("/");
}
export function boundary(value: string): number {
  if (!/^14\d{2}\/\d{2}\/\d{2}$/.test(value) || Number(value.slice(0, 4)) < 1402)
    throw new Error("Unsupported Jalali day");
  const y = Number(value.slice(0, 4));
  let low = Math.floor(Date.UTC(y + 621, 0, 1) / dayMs),
    high = Math.floor(Date.UTC(y + 622, 11, 31) / dayMs);
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const time = mid * dayMs - 12600000;
    const key = jalaliDay(new Date(time));
    if (key === value) return time;
    if (key < value) low = mid + 1;
    else high = mid - 1;
  }
  throw new Error("Invalid Jalali day");
}
export function reportPeriod(query: ReportQuery) {
  const start = boundary(query.from),
    end = boundary(query.to) + dayMs - 1;
  if (end < start || end - start + 1 > 366 * dayMs) throw new Error("Range must be 1 to 366 days");
  const previousEnd = start - 1,
    previousStart = start - (end - start + 1);
  if (Number(jalaliDay(new Date(previousStart)).slice(0, 4)) < 1402)
    throw new Error("Comparison outside supported range");
  return {
    from: query.from,
    to: query.to,
    fromDate: new Date(start).toISOString(),
    toDate: new Date(end).toISOString(),
    previous: {
      from: jalaliDay(new Date(previousStart)),
      to: jalaliDay(new Date(previousEnd)),
      fromDate: new Date(previousStart).toISOString(),
      toDate: new Date(previousEnd).toISOString(),
    },
  };
}
export type FinancialRow = {
  id: string;
  userId: string;
  type: string;
  amount: number | null;
  transactionDate: Date;
  account: { userId: string; currency: string };
  category: { id: string; userId: string | null; name: string; nameEn: string } | null;
};
export function aggregateReport(
  rows: FinancialRow[],
  owner: string,
  query: ReportQuery,
  from: string,
  to: string
) {
  const start = boundary(from),
    end = boundary(to) + dayMs - 1;
  const relevant = rows.filter(
    (row) =>
      row.userId === owner &&
      row.account.userId === owner &&
      row.account.currency === query.currency &&
      row.transactionDate.getTime() >= start &&
      row.transactionDate.getTime() <= end
  );
  const valid = (row: FinancialRow) =>
    Number.isSafeInteger(row.amount) &&
    row.amount! >= 0 &&
    ["INCOME", "EXPENSE", "TRANSFER"].includes(row.type);
  const partial = relevant.some((row) => !valid(row));
  const sum = (items: FinancialRow[], type: string) => {
    let amount = 0;
    for (const row of items)
      if (row.type === type) {
        amount += row.amount!;
        if (!Number.isSafeInteger(amount)) throw new Error("Unsafe report sum");
      }
    return amount;
  };
  const money = (items: FinancialRow[]) => {
    const complete = items.every(valid);
    const income = complete && items.length ? sum(items, "INCOME") : null,
      expense = complete && items.length ? sum(items, "EXPENSE") : null;
    return {
      currency: query.currency,
      count: items.length,
      status: !items.length
        ? ("empty" as const)
        : complete
          ? ("complete" as const)
          : ("partial" as const),
      income,
      expense,
      net: income !== null && expense !== null ? income - expense : null,
      incomeShare:
        income !== null && expense !== null && (income > 0 || expense > 0)
          ? (income / (income + expense)) * 100
          : null,
    };
  };
  const buckets = new Map<string, FinancialRow[]>();
  // Include every calendar bucket with explicit empty/null rather than fake zero points.
  for (let time = start; time <= end; time += dayMs) {
    const key = jalaliDay(new Date(time)).slice(0, query.granularity === "month" ? 7 : 10);
    if (!buckets.has(key)) buckets.set(key, []);
  }
  for (const row of relevant) {
    const key = jalaliDay(row.transactionDate).slice(0, query.granularity === "month" ? 7 : 10);
    buckets.get(key)!.push(row);
  }
  const groups = new Map<
    string,
    {
      category: { id: string; name: string; nameEn: string } | null;
      type: "INCOME" | "EXPENSE";
      rows: FinancialRow[];
    }
  >();
  for (const row of relevant) {
    if (row.type !== "INCOME" && row.type !== "EXPENSE") continue;
    const category =
      row.category?.userId === owner
        ? { id: row.category.id, name: row.category.name, nameEn: row.category.nameEn }
        : null;
    const key = `${row.type}/${category?.id ?? "unavailable"}`;
    const group = groups.get(key) ?? { category, type: row.type, rows: [] };
    group.rows.push(row);
    groups.set(key, group);
  }
  const overview = money(relevant);
  const categories = [...groups.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, group]) => {
      const amount = partial ? null : sum(group.rows, group.type);
      const total = group.type === "INCOME" ? overview.income : overview.expense;
      return {
        currency: query.currency,
        category: group.category,
        type: group.type,
        count: group.rows.length,
        amount,
        percentage: amount !== null && total !== null && total > 0 ? (amount / total) * 100 : null,
      };
    });
  const trend = [...buckets].map(([period, items]) => ({ period, ...money(items) }));
  const maximum = Math.max(0, ...trend.flatMap((point) => [point.income ?? 0, point.expense ?? 0]));
  return {
    overview,
    trend: trend.map((point) => ({
      ...point,
      incomeWidth: point.income !== null && maximum > 0 ? (point.income / maximum) * 100 : null,
      expenseWidth: point.expense !== null && maximum > 0 ? (point.expense / maximum) * 100 : null,
    })),
    categories,
  };
}
export function buildFinancialReport(rows: FinancialRow[], owner: string, query: ReportQuery) {
  const period = reportPeriod(query);
  const current = aggregateReport(rows, owner, query, period.from, period.to);
  const previous = aggregateReport(rows, owner, query, period.previous.from, period.previous.to);
  const a = current.overview,
    b = previous.overview;
  const change = a.net !== null && b.net !== null ? a.net - b.net : null;
  if (change !== null && !Number.isSafeInteger(change)) throw new Error("Unsafe comparison");
  return {
    version: 1 as const,
    currency: query.currency,
    timezone: "Asia/Tehran" as const,
    calendar: "persian" as const,
    granularity: query.granularity,
    period,
    ...current,
    comparison: { currency: query.currency, previous: b, netChange: change },
    truncated: false as const,
  };
}
export type FinancialReport = ReturnType<typeof buildFinancialReport>;
