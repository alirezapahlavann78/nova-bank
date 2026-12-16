export type RecordKind = "accounts" | "cards";
export const ACCOUNT_TYPES = ["BANK", "CASH", "WALLET", "CREDIT"] as const;
export const CARD_TYPES = ["DEBIT", "CREDIT", "PREPAID"] as const;
export const RECORD_CURRENCIES = ["IRT", "USD", "EUR"] as const;
export const validRecordId = (value: unknown): value is string => typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
export const latinDigits = (value: string) => value.replace(/[۰-۹]/g, digit => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit))).replace(/[٠-٩]/g, digit => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)));
const text = (value: unknown) => typeof value === "string" && value.trim() ? value.trim() : null;
const obj = (value: unknown): Record<string, unknown> => value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
const enumValue = (value: unknown, allowed: readonly string[]) => typeof value === "string" && allowed.includes(value) ? value : null;
const persianDigits = (value: string) => value.replace(/\d/g, digit => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);
export function safeLast4(value: unknown): string { return typeof value === "string" && /^\d{4}$/.test(latinDigits(value)) ? latinDigits(value) : ""; }
export function maskedCard(value: unknown): string { const last4 = safeLast4(value); return last4 ? `•••• •••• •••• ${persianDigits(last4)}` : "شماره پوشیده در دسترس نیست"; }
export function maskedAccount(value: unknown): string {
  if (typeof value !== "string") return "شناسه پوشیده در دسترس نیست";
  const match = latinDigits(value).match(/\d{4}$/);
  return match ? `•••• ${persianDigits(match[0])}` : "شناسه پوشیده در دسترس نیست";
}
type BaseRecord = { id: string; name: string | null; active: boolean | null; createdAt: string | null; updatedAt: string | null };
export type AccountRecord = BaseRecord & { kind: "accounts"; type: string | null; currency: string | null; balance: number | null; bank: string | null; maskedNumber: string };
export type CardRecord = BaseRecord & { kind: "cards"; type: string | null; last4: string; accountId: string | null };
export type MoneyRecord = AccountRecord | CardRecord;
export function parseMoneyRecord(raw: unknown, owner: string, kind: RecordKind, expectedId?: string): MoneyRecord {
  const value = obj(raw);
  if (!owner || value.userId !== owner || !validRecordId(value.id) || (expectedId && value.id !== expectedId)) throw new Error("Invalid owned record");
  const base = { id: value.id, name: text(value.name), active: typeof value.isActive === "boolean" ? value.isActive : null, createdAt: text(value.createdAt), updatedAt: text(value.updatedAt) };
  if (kind === "accounts") return { ...base, kind, type: enumValue(value.type, ACCOUNT_TYPES), currency: enumValue(value.currency, RECORD_CURRENCIES), balance: typeof value.balance === "number" && Number.isSafeInteger(value.balance) ? value.balance : null, bank: text(obj(value.bank).name), maskedNumber: maskedAccount(value.accountNumber) };
  return { ...base, kind, type: enumValue(value.cardType, CARD_TYPES), last4: safeLast4(value.last4), accountId: validRecordId(value.accountId) ? value.accountId : null };
}
export function parseMoneyList(raw: unknown, owner: string, kind: RecordKind): MoneyRecord[] {
  if (!Array.isArray(raw)) throw new Error("Invalid list");
  const rows = raw.map(value => parseMoneyRecord(value, owner, kind));
  if (new Set(rows.map(row => row.id)).size !== rows.length) throw new Error("Duplicate record");
  return rows;
}
export interface RecordForm { name: string; type: string; currency: string; balance: string; last4: string; accountId: string; }
export function buildRecordPayload(kind: RecordKind, form: RecordForm, editing: boolean, accounts: MoneyRecord[]): Record<string, string | number> {
  const name = form.name.trim();
  if (!name || name.length > 100) throw new Error("نام باید بین یک تا صد نویسه باشد.");
  if (kind === "accounts") {
    if (editing) return { name }; // balance/currency/type/bank/identifiers are not editable here
    if (!ACCOUNT_TYPES.includes(form.type as typeof ACCOUNT_TYPES[number]) || !RECORD_CURRENCIES.includes(form.currency as typeof RECORD_CURRENCIES[number])) throw new Error("نوع و ارز معتبر را انتخاب کنید.");
    const balance = latinDigits(form.balance.trim());
    if (!/^\d+$/.test(balance) || !Number.isSafeInteger(Number(balance)) || Number(balance) > 2147483647) throw new Error("موجودی اولیه را به عدد صحیح نامنفی و در محدوده قرارداد وارد کنید؛ صفر باید صریح وارد شود.");
    return { name, type: form.type, currency: form.currency, initialBalance: Number(balance) };
  }
  if (!safeLast4(form.last4) || !CARD_TYPES.includes(form.type as typeof CARD_TYPES[number])) throw new Error("فقط چهار رقم پایانی و نوع معتبر کارت را وارد کنید.");
  const fields = { name, last4: safeLast4(form.last4), cardType: form.type };
  if (editing) return fields;
  if (!validRecordId(form.accountId) || !accounts.some(account => account.kind === "accounts" && account.id === form.accountId && account.active === true)) throw new Error("یک حساب فعال از فهرست حساب‌های خود انتخاب کنید.");
  return { ...fields, accountId: form.accountId };
}
/** No automatic retry: a failed non-idempotent request can have an unknown outcome. */
export function createMutationGate(timeoutMs = 20000) {
  let busy = false;
  let uncertain = false;
  return {
    async run(operation: () => Promise<void>): Promise<"success" | "busy" | "uncertain" | "error"> {
      if (uncertain) return "uncertain";
      if (busy) return "busy";
      busy = true;
      let timer: ReturnType<typeof setTimeout> | undefined;
      try {
        await Promise.race([operation(), new Promise<never>((_, reject) => { timer = setTimeout(() => reject(new Error("Unconfirmed request")), timeoutMs); })]);
        return "success";
      }
      catch { uncertain = true; return "error"; }
      finally { if (timer) clearTimeout(timer); busy = false; }
    },
  };
}
