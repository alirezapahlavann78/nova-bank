import { z } from "zod";
const amount = z.number().int().safe().nullable();
const currency = z.enum(["IRT", "USD", "EUR"]);
const money = z.object({
  currency,
  count: z.number().int().nonnegative(),
  status: z.enum(["empty", "complete", "partial"]),
  income: amount,
  expense: amount,
  net: amount,
  incomeShare: z.number().min(0).max(100).nullable(),
});
const range = z.object({
  from: z.string(),
  to: z.string(),
  fromDate: z.string().datetime(),
  toDate: z.string().datetime(),
});
export const financialReportSchema = z.object({
  version: z.literal(1),
  currency,
  timezone: z.literal("Asia/Tehran"),
  calendar: z.literal("persian"),
  granularity: z.enum(["day", "month"]),
  period: range.extend({ previous: range }),
  overview: money,
  trend: z
    .array(
      money.extend({
        period: z.string(),
        incomeWidth: z.number().min(0).max(100).nullable(),
        expenseWidth: z.number().min(0).max(100).nullable(),
      })
    )
    .max(366),
  categories: z.array(
    z.object({
      currency,
      category: z
        .object({ id: z.string().uuid(), name: z.string(), nameEn: z.string() })
        .nullable(),
      type: z.enum(["INCOME", "EXPENSE"]),
      count: z.number().int().nonnegative(),
      amount,
      percentage: z.number().min(0).max(100).nullable(),
    })
  ),
  comparison: z.object({ currency, previous: money, netChange: amount }),
  truncated: z.literal(false),
});
export type FinancialReport = z.infer<typeof financialReportSchema>;
export type ReportSelection = {
  from: string;
  to: string;
  currency: "IRT" | "USD" | "EUR";
  granularity: "day" | "month";
};
export function parseFinancialReport(raw: unknown, selected: ReportSelection): FinancialReport {
  const report = financialReportSchema.parse(raw);
  if (
    report.currency !== selected.currency ||
    report.period.from !== selected.from ||
    report.period.to !== selected.to ||
    report.granularity !== selected.granularity
  )
    throw new Error("Unexpected report context");
  for (const money of [report.overview, ...report.trend, report.comparison.previous]) {
    if (
      money.currency !== report.currency ||
      (money.status !== "complete" &&
        [money.income, money.expense, money.net].some((value) => value !== null))
    )
      throw new Error("Invalid monetary context");
  }
  if (
    report.comparison.currency !== report.currency ||
    report.categories.some((row) => row.currency !== report.currency)
  )
    throw new Error("Mixed currency report");
  return report;
}
export type BankReference = { id: string; name: string; nameEn: string };
export function parseBankReferences(raw: unknown): BankReference[] {
  const rows = z
    .array(z.object({ id: z.string().uuid(), name: z.string(), nameEn: z.string() }))
    .parse(raw);
  if (new Set(rows.map((row) => row.id)).size !== rows.length) throw new Error("Duplicate bank");
  return rows;
}
export const BANK_CONNECTION_CAPABILITIES = Object.freeze({
  externalSync: false,
  oauth: false,
  connect: false,
  revoke: false,
});
