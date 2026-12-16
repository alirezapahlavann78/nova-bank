import { useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { Button, ConfirmationSheet, ErrorState, SectionHeader, Typography } from "../../ui/nova";
import { useMoneyRecords, useRecordMutation } from "../../../hooks/useMoneyRecords";
import { archiveMoneyRecord } from "../../../services/accountsCards";
import type { RecordKind } from "../../../utils/accountsCards";
import { MoneyRecordForm } from "./MoneyRecordForm";
import { MoneyModulePage, MoneyRecordsState, MoneyRecordSummary, RecordDates, listRoute, recordTitles, styles } from "./MoneyModuleUI";
export function MoneyRecordDetail({ kind, id }: { kind: RecordKind; id: string }) {
  const router = useRouter(); const resource = useMoneyRecords(kind, id);
  const related = useMoneyRecords(kind === "accounts" ? "cards" : "accounts", undefined, !resource.invalidId && resource.state.status === "ready");
  const mutation = useRecordMutation();
  const [editing, setEditing] = useState(false); const [confirm, setConfirm] = useState(false);
  return <MoneyModulePage title={`جزئیات ${recordTitles[kind]}`} fallback={listRoute(kind)} testID={`${kind}-detail`}>
    {resource.invalidId ? <ErrorState title="شناسه مسیر معتبر نیست" message="از فهرست، رکورد موردنظر را انتخاب کنید." /> : <MoneyRecordsState state={resource.state} retry={resource.retry}>{rows => {
      const record = rows[0];
      if (editing) return <MoneyRecordForm key={record.id} kind={kind} record={record} onSaved={() => { setEditing(false); resource.retry(); related.retry(); }} onCancel={() => setEditing(false)} />;
      return <View style={styles.stack}>
        <MoneyRecordSummary record={record} /><RecordDates record={record} />
        {kind === "accounts" ? <Button label="تراکنش‌های این حساب" variant="secondary" onPress={() => router.push(`/money/transactions?accountId=${record.id}` as never)} /> : null}
        {kind === "cards" ? <Typography align="right">مسدودسازی و رفع مسدودی بانکی، نام دارنده و تاریخ انقضا قرارداد تأییدشده ندارند. آرشیو در نوا مسدودسازی کارت نیست.</Typography> : null}
        <SectionHeader title={kind === "accounts" ? "کارت‌های فعال مرتبط" : "حساب مرتبط"} />
        <MoneyRecordsState state={related.state} retry={related.retry}>{items => {
          const matches = items.filter(item => kind === "accounts" ? item.kind === "cards" && item.accountId === record.id : record.kind === "cards" && item.kind === "accounts" && item.id === record.accountId);
          return matches.length ? matches.map(item => <View key={item.id} style={styles.card}><MoneyRecordSummary record={item} /><Button variant="secondary" label="جزئیات رکورد مرتبط" onPress={() => router.push(`${listRoute(item.kind)}/${item.id}` as never)} /></View>) : <Typography align="right">رکورد مرتبط فعالی در فهرست قابل مشاهده نیست؛ این به معنی نبود رکورد آرشیوشده نیست.</Typography>;
        }}</MoneyRecordsState>
        <Typography variant="caption" align="right">این فهرست ارتباط‌ها فقط رکوردهای فعال را برمی‌گرداند.</Typography>
        <Button variant="secondary" label="ویرایش رکورد" onPress={() => setEditing(true)} disabled={mutation.busy || confirm || mutation.error} />
        {record.active === true ? <Button variant="destructive" label="آرشیو در نوا" onPress={() => setConfirm(true)} disabled={mutation.busy || mutation.error} /> : null}
        {confirm && !mutation.busy && !mutation.error ? <ConfirmationSheet title="آرشیو رکورد در نوا؟" description={kind === "accounts" ? "حساب از فهرست فعال نوا خارج می‌شود؛ حساب بانکی بسته نمی‌شود و کارت‌های مرتبط خودکار آرشیو نمی‌شوند." : "رکورد از فهرست فعال نوا خارج می‌شود؛ کارت بانکی مسدود یا لغو نمی‌شود."} destructive confirmLabel="تأیید آرشیو" onCancel={() => setConfirm(false)} onConfirm={() => { void mutation.run(token => archiveMoneyRecord(kind, record.id, token), () => router.replace(listRoute(kind) as never)); }} /> : null}
        {mutation.busy ? <Typography accessibilityState={{ busy: true }} align="right">در حال دریافت تأیید آرشیو…</Typography> : null}
        {mutation.error ? <ErrorState title="آرشیو تأیید نشد" message="نتیجه درخواست ممکن است نامشخص باشد؛ فهرست را به‌روز کنید. هیچ مسدودسازی بانکی ادعا نمی‌شود." /> : null}
      </View>;
    }}</MoneyRecordsState>}
    <Button variant="secondary" label="بازگشت به فهرست" disabled={mutation.busy} onPress={() => router.replace(listRoute(kind) as never)} />
  </MoneyModulePage>;
}
