/** Narrow, runtime-validated read models. No monetary aggregation belongs here. */
export type HomeCurrency = "IRT" | "USD" | "EUR";
export type AccountPreview = {
  id: string;
  name: string | null;
  type: string | null;
  currency: HomeCurrency | null;
  balance: number | null;
  bank: string | null;
  active: boolean | null;
};
export type TransactionPreview = {
  id: string;
  description: string | null;
  type: string | null;
  currency: HomeCurrency | null;
  amount: number | null;
  date: string | null;
  account: string | null;
};
export type GoalPreview = {
  id: string;
  name: string | null;
  currency: HomeCurrency | null;
  target: number | null;
  current: number | null;
  percentage: number | null;
  date: string | null;
};
export type LoanPreview = {
  id: string;
  name: string | null;
  currency: HomeCurrency | null;
  remaining: number | null;
  status: string | null;
};
export type ResourceState<T> =
  | { status: "loading" }
  | { status: "error" }
  | { status: "unavailable" }
  | { status: "ready"; data: T[]; receivedAt: string };
const text = (value: unknown): string | null =>
  typeof value === "string" && value.trim() ? value.trim() : null;
export const integerMoney = (value: unknown): number | null =>
  typeof value === "number" && Number.isSafeInteger(value) ? value : null;
const positiveMoney = (value: unknown) => {
  const amount = integerMoney(value);
  return amount !== null && amount >= 0 ? amount : null;
};
const currency = (value: unknown): HomeCurrency | null =>
  value === "IRT" || value === "USD" || value === "EUR" ? value : null;
const object = (value: unknown): Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
const enumText = (value: unknown, allowed: readonly string[]): string | null =>
  typeof value === "string" && allowed.includes(value) ? value : null;
function rows(raw: unknown, owner: string): Record<string, unknown>[] {
  if (!Array.isArray(raw) || !owner) throw new Error("Invalid list");
  const result = raw.map(object);
  if (result.some((row) => !text(row.id) || row.userId !== owner))
    throw new Error("Invalid owner or identity");
  if (new Set(result.map((row) => row.id)).size !== result.length)
    throw new Error("Duplicate identity");
  return result;
}
export function parseAccounts(raw: unknown, owner: string): AccountPreview[] {
  return rows(raw, owner).map((row) => ({
    id: row.id as string,
    name: text(row.name),
    type: enumText(row.type, ["BANK", "CASH", "WALLET", "CREDIT"]),
    currency: currency(row.currency),
    balance: integerMoney(row.balance),
    bank: text(object(row.bank).name),
    active: typeof row.isActive === "boolean" ? row.isActive : null,
  }));
}
export function parseTransactions(raw: unknown, owner: string): TransactionPreview[] {
  const envelope = object(raw);
  if (
    envelope.page !== 1 ||
    envelope.limit !== 5 ||
    !Number.isSafeInteger(envelope.total) ||
    (envelope.total as number) < 0
  )
    throw new Error("Invalid page");
  const records = rows(envelope.data, owner);
  if (records.length > 5 || records.length > (envelope.total as number))
    throw new Error("Invalid page size");
  return records.map((row) => ({
    id: row.id as string,
    description: text(row.description),
    type: enumText(row.type, ["INCOME", "EXPENSE", "TRANSFER"]),
    currency: currency(object(row.account).currency),
    amount: positiveMoney(row.amount),
    date: text(row.transactionDate),
    account: text(object(row.account).name),
  }));
}
export function parseGoals(raw: unknown, owner: string): GoalPreview[] {
  return rows(raw, owner).map((row) => ({
    id: row.id as string,
    name: text(row.name),
    currency: currency(row.currency),
    target: positiveMoney(row.targetAmount),
    current: positiveMoney(row.currentAmount),
    percentage:
      positiveMoney(row.targetAmount) !== null &&
      positiveMoney(row.currentAmount) !== null &&
      typeof row.percentageComplete === "number" &&
      Number.isFinite(row.percentageComplete) &&
      row.percentageComplete >= 0
        ? row.percentageComplete
        : null,
    date: text(row.targetDate),
  }));
}
export function parseLoans(raw: unknown, owner: string): LoanPreview[] {
  return rows(raw, owner).map((row) => ({
    id: row.id as string,
    name: text(object(row.product).name),
    currency: currency(row.currency),
    remaining: positiveMoney(row.remainingBalance),
    status: enumText(row.status, ["APPROVED", "ACTIVE", "COMPLETED", "DEFAULTED", "CANCELLED"]),
  }));
}

const units: Record<string, string> = {
  IRT: "تومان",
  IRR: "ریال",
  USD: "دلار آمریکا",
  EUR: "یورو",
};
export function formatHomeMoney(value: unknown, code: unknown): string {
  const amount = integerMoney(value);
  if (amount === null || typeof code !== "string" || !Object.hasOwn(units, code))
    return "مبلغ در دسترس نیست";
  return `${new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 0 }).format(amount)} ${units[code]}`;
}
export function formatTransactionAmount(row: TransactionPreview): string {
  if (
    row.amount === null ||
    row.amount < 0 ||
    !["INCOME", "EXPENSE", "TRANSFER"].includes(row.type ?? "")
  )
    return "مبلغ در دسترس نیست";
  const amount = formatHomeMoney(row.amount, row.currency);
  if (amount === "مبلغ در دسترس نیست") return amount;
  return `${row.type === "INCOME" ? "+" : row.type === "EXPENSE" ? "−" : ""}${amount}`;
}
export function formatHomeDate(value: unknown, includeTime = false): string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:\d{2})$/.test(value))
    return "تاریخ در دسترس نیست";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "تاریخ در دسترس نیست";
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Tehran",
    ...(includeTime ? ({ hour: "2-digit", minute: "2-digit" } as const) : {}),
  }).format(date);
}
export const HOME_UNAVAILABLE = [
  {
    id: "cash-flow",
    title: "جریان نقدی",
    route: "/money/cash-flow",
    message:
      "خلاصه درآمد و هزینه با دوره و ارز تفکیک‌شده تأیید نشده است؛ مبلغی نمایش داده نمی‌شود.",
  },
  {
    id: "budgets",
    title: "بودجه‌ها",
    route: "/grow/budgets",
    message: "محاسبه هزینه بودجه به تفکیک ارز تأیید نشده است؛ پیشرفت بودجه در خانه در دسترس نیست.",
  },
  {
    id: "wealth",
    title: "سرمایه و دارایی",
    route: "/grow/portfolio",
    message:
      "ارزش‌گذاری با داده واقعی بازار تأیید نشده است؛ داده آزمایشی در خانه نمایش داده نمی‌شود.",
  },
] as const;

/** Independent request lifecycle; session cleanup blocks late results and clears deadline. */
export function requestHomeResource<T>(
  token: string | null,
  owner: string | null,
  load: (token: string) => Promise<unknown>,
  parse: (raw: unknown, owner: string) => T[],
  publish: (state: ResourceState<T>) => void,
  timeoutMs = 15000
): () => void {
  let active = true;
  if (!token || !owner) {
    publish({ status: "unavailable" });
    return () => {
      active = false;
    };
  }
  publish({ status: "loading" });
  const timer = setTimeout(() => {
    if (active) publish({ status: "error" });
    active = false;
  }, timeoutMs);
  void (async () => {
    try {
      const raw = await load(token);
      if (!active) return;
      const data = parse(raw, owner);
      if (active) publish({ status: "ready", data, receivedAt: new Date().toISOString() });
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
