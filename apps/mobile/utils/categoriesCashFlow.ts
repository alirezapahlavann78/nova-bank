import { validRecordId, latinDigits } from "./accountsCards";
import {
  EMPTY_FILTERS,
  jalaliBoundary,
  object,
  transactionQuery,
  type TransactionFilters,
} from "./transactions";
export type CategoryKind = "INCOME" | "EXPENSE";
export const CATEGORY_KINDS = ["INCOME", "EXPENSE"] as const;
export const CATEGORY_ICONS = [
  "grid-outline",
  "restaurant-outline",
  "car-outline",
  "home-outline",
  "cart-outline",
  "medical-outline",
  "school-outline",
  "briefcase-outline",
  "cash-outline",
  "gift-outline",
] as const;
export type CategoryRecord = {
  id: string;
  name: string | null;
  nameEn: string | null;
  type: CategoryKind | null;
  icon: (typeof CATEGORY_ICONS)[number];
  active: boolean | null;
};
const text = (value: unknown) => (typeof value === "string" && value.trim() ? value.trim() : null);
export function parseOwnedCategories(raw: unknown, owner: string): CategoryRecord[] {
  if (!owner || !Array.isArray(raw)) throw new Error("Invalid category list");
  const result = raw.map((item): CategoryRecord => {
    const row = object(item);
    if (!validRecordId(row.id) || row.userId !== owner) throw new Error("Invalid owned category");
    return {
      id: row.id,
      name: text(row.name),
      nameEn: text(row.nameEn),
      type: row.type === "INCOME" || row.type === "EXPENSE" ? row.type : null,
      icon:
        typeof row.icon === "string" &&
        CATEGORY_ICONS.includes(row.icon as (typeof CATEGORY_ICONS)[number])
          ? (row.icon as (typeof CATEGORY_ICONS)[number])
          : ("grid-outline" as const),
      active: typeof row.isActive === "boolean" ? row.isActive : null,
    };
  });
  if (new Set(result.map((item) => item.id)).size !== result.length)
    throw new Error("Duplicate category");
  return result;
}
export function filterCategories(rows: CategoryRecord[], kind: string) {
  // This endpoint returns the complete unpaginated list, unlike paginated transactions.
  if (!kind) return rows;
  if (!CATEGORY_KINDS.includes(kind as CategoryKind)) throw new Error("Invalid category filter");
  return rows.filter((row) => row.type === kind);
}
export function categoryName(row: CategoryRecord, english = false) {
  return english
    ? (row.nameEn ?? row.name ?? "Unnamed category")
    : (row.name ?? row.nameEn ?? "دسته بدون نام");
}
export function readTransactionRouteFilters(params: Record<string, unknown>): TransactionFilters {
  const filters = { ...EMPTY_FILTERS };
  for (const field of ["accountId", "categoryId", "type", "from", "to"] as const) {
    const value = params[field];
    if (value !== undefined) {
      if (typeof value !== "string") throw new Error("Invalid route filter");
      filters[field] = value;
    }
  }
  transactionQuery(filters, 1);
  return filters;
}
export function filteredTransactionsRoute(filters: TransactionFilters): string {
  transactionQuery(filters, 1);
  const query = new URLSearchParams();
  for (const key of ["accountId", "categoryId", "type", "from", "to"] as const)
    if (filters[key]) query.set(key, filters[key]);
  return `/money/transactions?${query.toString()}`;
}
export type CashPeriod = "week" | "month" | "last-month" | "three-months" | "custom";
export type PeriodRange = { from: string; to: string };
const calendar = new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: "Asia/Tehran",
});
export function jalaliInput(date: Date): string {
  if (!Number.isFinite(date.getTime())) throw new Error("Invalid date");
  const parts = calendar.formatToParts(date);
  return ["year", "month", "day"]
    .map((key) => parts.find((part) => part.type === key)?.value.padStart(2, "0"))
    .join("/");
}
const dayBefore = (day: string) => jalaliInput(new Date(Date.parse(jalaliBoundary(day)) - 1));
const firstDay = (day: string) => `${day.slice(0, 7)}/01`;
export function validatePeriod(range: PeriodRange): PeriodRange {
  const result = { from: latinDigits(range.from.trim()), to: latinDigits(range.to.trim()) };
  if (!result.from || !result.to) throw new Error("Both dates required");
  transactionQuery({ ...EMPTY_FILTERS, ...result }, 1);
  return result;
}
export function cashPeriod(period: CashPeriod, now: Date, custom?: PeriodRange): PeriodRange {
  const today = jalaliInput(now);
  const start = firstDay(today);
  if (period === "custom") {
    if (!custom) throw new Error("Custom period required");
    return validatePeriod(custom);
  }
  if (period === "month") return validatePeriod({ from: start, to: today });
  if (period === "last-month") {
    const to = dayBefore(start);
    return validatePeriod({ from: firstDay(to), to });
  }
  if (period === "three-months") {
    const previous = firstDay(dayBefore(start));
    return validatePeriod({ from: firstDay(dayBefore(previous)), to: today });
  }
  if (period !== "week") throw new Error("Invalid period");
  // Iranian week starts Saturday; derive weekday of the selected Tehran calendar day.
  const midnight = Date.parse(jalaliBoundary(today));
  const localWeekday = new Date(midnight + 12600000).getUTCDay();
  const elapsed = (localWeekday + 1) % 7;
  return validatePeriod({ from: jalaliInput(new Date(midnight - elapsed * 86400000)), to: today });
}
export function precedingPeriod(range: PeriodRange): PeriodRange {
  const safe = validatePeriod(range);
  const from = Date.parse(jalaliBoundary(safe.from)),
    to = Date.parse(jalaliBoundary(safe.to, true));
  return validatePeriod({
    from: jalaliInput(new Date(from - (to - from + 1))),
    to: dayBefore(safe.from),
  });
}
export function displayPeriod(range: PeriodRange, english = false): string {
  const formatter = new Intl.DateTimeFormat(english ? "en-US-u-ca-persian" : "fa-IR-u-ca-persian", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Tehran",
  });
  return `${formatter.format(new Date(jalaliBoundary(range.from)))} — ${formatter.format(new Date(jalaliBoundary(range.to, true)))}`;
}
// These are capabilities, not data. Unsafe report values are never loaded or converted to zero.
export const CASH_FLOW_CAPABILITIES = Object.freeze({
  income: false,
  expense: false,
  net: false,
  trend: false,
  weightedCategories: false,
  comparison: false,
});

/** URL-backed selection survives leaving Cash Flow for transactions and returning. */
export function readCashSelection(
  params: Record<string, unknown>,
  now: Date
): { period: CashPeriod; range: PeriodRange } {
  const period = params.period ?? "month";
  if (
    typeof period !== "string" ||
    !["week", "month", "last-month", "three-months", "custom"].includes(period)
  )
    throw new Error("Invalid period");
  if (params.from !== undefined || params.to !== undefined) {
    if (typeof params.from !== "string" || typeof params.to !== "string")
      throw new Error("Invalid dates");
    return {
      period: period as CashPeriod,
      range: validatePeriod({ from: params.from, to: params.to }),
    };
  }
  return { period: period as CashPeriod, range: cashPeriod(period as CashPeriod, now) };
}
