import { View } from "react-native";
import { useRouter } from "expo-router";
import { Button, Typography } from "../../ui/nova";
import { useMoneyRecords } from "../../../hooks/useMoneyRecords";
import type { RecordKind } from "../../../utils/accountsCards";
import { MoneyModulePage, MoneyRecordSummary, MoneyRecordsState, recordTitles, listRoute, styles } from "./MoneyModuleUI";
export function MoneyRecordsList({ kind }: { kind: RecordKind }) {
  const router = useRouter(); const resource = useMoneyRecords(kind);
  return <MoneyModulePage title={recordTitles[kind]} testID={`${kind}-list`}>
    <Typography align="right">رکوردهای ثبت‌شده در نوا؛ اتصال یا همگام‌سازی بانکی از این فهرست تأیید نمی‌شود.</Typography>
    <Button label={kind === "accounts" ? "ثبت حساب" : "ثبت رکورد کارت"} onPress={() => router.push(`${listRoute(kind)}/new` as never)} />
    <Button variant="secondary" label={kind === "accounts" ? "کارت‌ها" : "حساب‌ها"} onPress={() => router.push(listRoute(kind === "accounts" ? "cards" : "accounts") as never)} />
    <Button variant="tertiary" label="به‌روزرسانی فهرست" onPress={resource.retry} />
    <MoneyRecordsState state={resource.state} retry={resource.retry}>{rows => rows.map(record => <View key={record.id} style={styles.card}>
      <MoneyRecordSummary record={record} />
      <Button variant="secondary" label={`جزئیات ${record.name ?? "رکورد"}`} onPress={() => router.push(`${listRoute(kind)}/${record.id}` as never)} />
    </View>)}</MoneyRecordsState>
    {kind === "cards" ? <Typography align="right">وضعیت فعال یا آرشیو، فقط وضعیت رکورد نوا است. مسدودسازی و رفع مسدودی بانکی پشتیبانی نمی‌شود.</Typography> : null}
  </MoneyModulePage>;
}
