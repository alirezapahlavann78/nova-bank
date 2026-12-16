import { z } from "zod";
import { latinDigits, validRecordId } from "./accountsCards";
import { formatHomeDate, formatHomeMoney, type HomeCurrency } from "./homeFinance";
export const TRANSACTION_TYPES = ["INCOME", "EXPENSE", "TRANSFER"] as const;
export const transactionTypeTitles: Record<string, string> = {
  INCOME: "درآمد",
  EXPENSE: "هزینه",
  TRANSFER: "انتقال؛ نه درآمد یا هزینه",
};
export const PAGE_SIZE = 20;
export const object = (raw: unknown): Record<string, unknown> =>
  raw !== null && typeof raw === "object" && !Array.isArray(raw)
    ? (raw as Record<string, unknown>)
    : {};
const text = (raw: unknown) => (typeof raw === "string" && raw.trim() ? raw.trim() : null);
const timestampSchema = z.string().datetime({ offset: true });
const timestamp = (raw: unknown): string | null => {
  const result = timestampSchema.safeParse(raw);
  return result.success ? result.data : null;
};
export type TransactionRecord = {
  id: string;
  description: string | null;
  amount: number | null;
  type: string | null;
  currency: HomeCurrency | null;
  accountId: string | null;
  account: string | null;
  categoryId: string | null;
  date: string | null;
  createdAt: string | null;
  updatedAt: string | null;
};
export type TransactionPage = {
  data: TransactionRecord[];
  page: number;
  totalPages: number;
  total: number;
};
export type CategoryOption = { id: string; name: string | null };
export function parseCategories(raw: unknown, owner: string): CategoryOption[] {
  if (!owner || !Array.isArray(raw)) throw new Error("Invalid categories");
  const result = raw.map((item) => {
    const row = object(item);
    if (row.userId !== owner || !validRecordId(row.id)) throw new Error("Invalid owner");
    return { id: row.id, name: text(row.name) };
  });
  if (new Set(result.map((item) => item.id)).size !== result.length)
    throw new Error("Duplicate category");
  return result;
}
export function parseTransaction(
  raw: unknown,
  owner: string,
  expectedId?: string
): TransactionRecord {
  const row = object(raw);
  if (
    !owner ||
    row.userId !== owner ||
    !validRecordId(row.id) ||
    (expectedId && expectedId !== row.id)
  )
    throw new Error("Invalid owned transaction");
  const account = object(row.account);
  const linked = validRecordId(row.accountId) && account.id === row.accountId;
  const code = linked ? account.currency : null;
  return {
    id: row.id,
    description: text(row.description),
    amount: typeof row.amount === "number" && Number.isSafeInteger(row.amount) ? row.amount : null,
    type:
      typeof row.type === "string" &&
      TRANSACTION_TYPES.includes(row.type as (typeof TRANSACTION_TYPES)[number])
        ? row.type
        : null,
    currency: code === "IRT" || code === "USD" || code === "EUR" ? code : null,
    accountId: linked ? (row.accountId as string) : null,
    account: linked ? text(account.name) : null,
    categoryId: validRecordId(row.categoryId) ? row.categoryId : null,
    date: timestamp(row.transactionDate),
    createdAt: timestamp(row.createdAt),
    updatedAt: timestamp(row.updatedAt),
  };
}
export function parseTransactionPage(raw: unknown, owner: string, page: number): TransactionPage {
  const value = object(raw);
  if (
    value.page !== page ||
    value.limit !== PAGE_SIZE ||
    !Number.isSafeInteger(value.total) ||
    (value.total as number) < 0 ||
    value.totalPages !== Math.ceil((value.total as number) / PAGE_SIZE) ||
    !Array.isArray(value.data) ||
    value.data.length > PAGE_SIZE ||
    value.data.length > (value.total as number)
  )
    throw new Error("Invalid page");
  const data = value.data.map((row) => parseTransaction(row, owner));
  if (new Set(data.map((row) => row.id)).size !== data.length)
    throw new Error("Duplicate transaction");
  return { data, page, total: value.total as number, totalPages: value.totalPages as number };
}
export function displayTransactionAmount(row: TransactionRecord): string {
  const formatted = formatHomeMoney(row.amount, row.currency);
  if (row.amount === null || formatted === "مبلغ در دسترس نیست") return formatted;
  if (row.amount < 0) return formatted; // preserve anomalous stored sign, never abs or double-sign
  return `${row.type === "INCOME" ? "+" : row.type === "EXPENSE" ? "−" : ""}${formatted}`;
}
export type TransactionFilters = {
  type: string;
  accountId: string;
  categoryId: string;
  from: string;
  to: string;
};
export const EMPTY_FILTERS: TransactionFilters = {
  type: "",
  accountId: "",
  categoryId: "",
  from: "",
  to: "",
};
// Intl Persian calendar is the same source used by existing Jalali display utilities.
const jalali = new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: "UTC",
});
function jalaliKey(date: Date) {
  const parts = jalali.formatToParts(date);
  return ["year", "month", "day"]
    .map((key) => parts.find((part) => part.type === key)?.value.padStart(2, "0"))
    .join("/");
}
export function jalaliBoundary(value: string, end = false): string {
  const normalized = latinDigits(value.trim());
  if (!/^1[34]\d{2}\/\d{2}\/\d{2}$/.test(normalized))
    throw new Error("تاریخ شمسی را به شکل ۱۴۰۵/۰۹/۲۳ وارد کنید.");
  const year = Number(normalized.slice(0, 4));
  let low = Math.floor(Date.UTC(year + 621, 0, 1) / 86400000),
    high = Math.floor(Date.UTC(year + 622, 11, 31) / 86400000);
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const key = jalaliKey(new Date(mid * 86400000));
    if (key === normalized) {
      // Modern Tehran UTC+03:30; restrict dates to post-DST years to avoid a false historical boundary.
      if (year < 1402) throw new Error("بازه تاریخ از سال ۱۴۰۲ پشتیبانی می‌شود.");
      return new Date(mid * 86400000 - 12600000 + (end ? 86399999 : 0)).toISOString();
    }
    if (key < normalized) low = mid + 1;
    else high = mid - 1;
  }
  throw new Error("روز تقویم شمسی معتبر نیست.");
}
export function transactionQuery(filters: TransactionFilters, page: number): string {
  if (!Number.isSafeInteger(page) || page < 1) throw new Error("Invalid page");
  const query = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
  if (filters.type) {
    if (!TRANSACTION_TYPES.includes(filters.type as (typeof TRANSACTION_TYPES)[number]))
      throw new Error("Invalid type");
    query.set("type", filters.type);
  }
  for (const field of ["accountId", "categoryId"] as const)
    if (filters[field]) {
      if (!validRecordId(filters[field])) throw new Error("Invalid filter ID");
      query.set(field, filters[field]);
    }
  const from = filters.from ? jalaliBoundary(filters.from) : "";
  const to = filters.to ? jalaliBoundary(filters.to, true) : "";
  if (from && to && from > to) throw new Error("تاریخ شروع نباید بعد از پایان باشد.");
  if (from) query.set("fromDate", from);
  if (to) query.set("toDate", to);
  return query.toString();
}
export function groupTransactions(rows: TransactionRecord[]) {
  const groups: { label: string; rows: TransactionRecord[] }[] = [];
  for (const row of rows) {
    const label = formatHomeDate(row.date);
    if (groups.at(-1)?.label === label) groups[groups.length - 1].rows.push(row);
    else groups.push({ label, rows: [row] });
  }
  return groups;
}
export const transactionDescriptionSchema = z
  .object({ description: z.string().trim().max(500, "شرح حداکثر ۵۰۰ نویسه است.") })
  .strict();
/** Read lifecycle with bounded wait and delivery cancellation; never leaks raw errors. */
export function requestTransaction<T>(
  load: () => Promise<unknown>,
  parse: (raw: unknown) => T,
  publish: (state: TransactionState<T>) => void,
  timeout = 15000
) {
  let active = true;
  publish({ status: "loading" });
  const timer = setTimeout(() => {
    if (active) publish({ status: "error" });
    active = false;
  }, timeout);
  void (async () => {
    try {
      const raw = await load();
      if (active) publish({ status: "ready", data: parse(raw) });
    } catch {
      if (active) publish({ status: "error" });
    } finally {
      clearTimeout(timer);
    }
  })();
  return () => {
    active = false;
    clearTimeout(timer);
  };
}
export type TransactionState<T> =
  { status: "loading" | "error" | "unavailable" } | { status: "ready"; data: T };
