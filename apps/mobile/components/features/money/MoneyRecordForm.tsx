import { useRef, useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { Button, CardSurface, ConfirmationSheet, ErrorState, Input, Typography } from "../../ui/nova";
import { useMoneyRecords, useRecordMutation } from "../../../hooks/useMoneyRecords";
import { createMoneyRecord, updateMoneyRecord } from "../../../services/accountsCards";
import { ACCOUNT_TYPES, CARD_TYPES, RECORD_CURRENCIES, buildRecordPayload, latinDigits, parseMoneyRecord, type MoneyRecord, type RecordForm, type RecordKind } from "../../../utils/accountsCards";
import { MoneyRecordsState, listRoute, styles, typeTitles } from "./MoneyModuleUI";
export function MoneyRecordForm({ kind, record, onSaved, onCancel }: { kind: RecordKind; record?: MoneyRecord; onSaved?: () => void; onCancel?: () => void }) {
  const router = useRouter(); const mutation = useRecordMutation();
  const accounts = useMoneyRecords("accounts", undefined, kind === "cards" && !record);
  const [form, setForm] = useState<RecordForm>({ name: record?.name ?? "", type: record?.type ?? (kind === "accounts" ? "BANK" : "DEBIT"), currency: record?.kind === "accounts" ? record.currency ?? "IRT" : "IRT", balance: "", last4: record?.kind === "cards" ? record.last4 : "", accountId: "" });
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<Record<string, string | number> | null>(null);
  const confirming = useRef(false);
  const set = (field: keyof RecordForm, value: string) => { if (!mutation.busy && !confirm) { setForm(previous => ({ ...previous, [field]: value })); setError(null); } };
  const review = () => {
    try { setConfirm(buildRecordPayload(kind, form, Boolean(record), accounts.state.status === "ready" ? accounts.state.data : [])); setError(null); }
    catch (failure) { setError(failure instanceof Error ? failure.message : "ورودی معتبر نیست."); }
  };
  const submit = () => {
    if (!confirm || confirming.current || mutation.busy || mutation.error) return;
    confirming.current = true;
    void mutation.run(async (token, owner) => {
      // Recheck ownership/active selection at submit, not only when selecting it.
      const body = buildRecordPayload(kind, form, Boolean(record), accounts.state.status === "ready" ? accounts.state.data : []);
      const raw = record ? await updateMoneyRecord(kind, record.id, token, body) : await createMoneyRecord(kind, token, body);
      parseMoneyRecord(raw, owner, kind, record?.id);
    }, () => { setConfirm(null); if (onSaved) onSaved(); else router.replace(listRoute(kind) as never); }).finally(() => { confirming.current = false; });
  };
  return <View testID={`${kind}-form`} style={styles.stack}>
    {!mutation.available ? <ErrorState title="نشست کاربری برای ثبت تغییرات آماده نیست" message="برای ادامه دوباره وارد حساب شوید." /> : null}
    <CardSurface style={styles.card}>
      <Typography align="right">{kind === "cards" ? "فقط ثبت مشخصات رکورد کارت؛ نه صدور کارت بانکی. نام، برچسب رکورد است و نام دارنده تأییدشده نیست." : "فقط ثبت یا ویرایش دفتر حساب نوا؛ بدون تغییر موجودی بانک."}</Typography>
      <Input label="نام رکورد" value={form.name} onChangeText={value => set("name", value)} maxLength={100} disabled={mutation.busy || Boolean(confirm)} />
      {(!record || kind === "cards") ? <>
        <Typography align="right">نوع</Typography>
        <View style={styles.choices}>{(kind === "accounts" ? ACCOUNT_TYPES : CARD_TYPES).map(type => <Button key={type} label={typeTitles[type]} variant={form.type === type ? "primary" : "secondary"} disabled={mutation.busy || Boolean(confirm)} onPress={() => set("type", type)} />)}</View>
      </> : null}
      {kind === "accounts" && !record ? <>
        <Typography align="right">ارز موجودی اولیه</Typography>
        <View style={styles.choices}>{RECORD_CURRENCIES.map(currency => <Button key={currency} label={currency === "IRT" ? "تومان" : currency === "USD" ? "دلار آمریکا" : "یورو"} variant={form.currency === currency ? "primary" : "secondary"} disabled={mutation.busy || Boolean(confirm)} onPress={() => set("currency", currency)} />)}</View>
        <Input label="موجودی اولیه دفتر نوا" helper="عدد صحیح در ارز انتخاب‌شده؛ برای موجودی صفر، صفر وارد کنید. ارزها تبدیل نمی‌شوند." value={form.balance} keyboardType="numeric" textDirection="ltr" onChangeText={value => set("balance", value)} maxLength={10} disabled={mutation.busy || Boolean(confirm)} />
        <Typography variant="caption" align="right">اتصال بانک، ویرایش شناسه حساب و انتخاب ارائه‌دهنده در این فرم پشتیبانی نمی‌شود.</Typography>
      </> : null}
      {kind === "cards" ? <>
        <Input label="فقط چهار رقم پایانی کارت" helper="هرگز شماره کامل کارت یا اطلاعات محرمانه را وارد نکنید." value={form.last4} autoComplete="off" textContentType="none" keyboardType="numeric" textDirection="ltr" maxLength={4} disabled={mutation.busy || Boolean(confirm)} onChangeText={value => { if (/^\d{0,4}$/.test(latinDigits(value))) set("last4", latinDigits(value)); }} />
        {!record ? <MoneyRecordsState state={accounts.state} retry={accounts.retry}>{rows => <View style={styles.card}>
          <Typography align="right">حساب فعال مرتبط را انتخاب کنید</Typography>
          {rows.filter(account => account.kind === "accounts" && account.active === true).map(account => <Button key={account.id} label={account.name ?? "حساب بدون نام"} variant={form.accountId === account.id ? "primary" : "secondary"} disabled={mutation.busy || Boolean(confirm)} onPress={() => set("accountId", account.id)} />)}
        </View>}</MoneyRecordsState> : null}
      </> : null}
      {error ? <Typography accessibilityRole="alert" align="right">{error}</Typography> : null}
      {!confirm ? <Button label="بررسی و تأیید" onPress={review} disabled={!mutation.available || mutation.busy || mutation.error} /> : null}
    </CardSurface>
    {confirm && !mutation.busy && !mutation.error ? <ConfirmationSheet title="تأیید ثبت تغییرات" description={`نام رکورد: ${form.name.trim()}؛ ${record ? "اطلاعات رکورد ویرایش می‌شود." : kind === "accounts" ? `نوع ${typeTitles[form.type]}؛ موجودی اولیه ${form.balance} ${form.currency === "IRT" ? "تومان" : form.currency === "USD" ? "دلار آمریکا" : "یورو"}` : `نوع ${typeTitles[form.type]}؛ فقط چهار رقم پایانی؛ حساب انتخاب‌شده از فهرست خودتان.`}`} onConfirm={submit} onCancel={() => setConfirm(null)} /> : null}
    {mutation.busy ? <Typography align="right" accessibilityState={{ busy: true }}>در حال ثبت؛ منتظر پاسخ سامانه بمانید.</Typography> : null}
    {mutation.error ? <ErrorState title="ثبت تغییرات تأیید نشد" message="ممکن است درخواست به سرور رسیده باشد. ارسال مجدد خودکار انجام نمی‌شود؛ ابتدا فهرست را بررسی و به‌روز کنید." /> : null}
    <Button variant="secondary" label={mutation.error ? "بررسی فهرست" : "انصراف"} disabled={mutation.busy} onPress={() => { if (onCancel && !mutation.error) onCancel(); else router.replace(listRoute(kind) as never); }} />
  </View>;
}
