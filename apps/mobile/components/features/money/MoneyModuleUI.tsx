import type { ReactNode } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { NovaPage, PageHeader, CardSurface, Typography, StatusBadge, MoneyAmount, LoadingState, ErrorState, EmptyState } from "../../ui/nova";
import { layout, spacing } from "../../../theme";
import { formatHomeMoney, formatHomeDate, type ResourceState } from "../../../utils/homeFinance";
import { maskedCard, type MoneyRecord, type RecordKind } from "../../../utils/accountsCards";
export const recordTitles = { accounts: "حساب‌ها", cards: "کارت‌ها" };
export const typeTitles: Record<string, string> = { BANK: "بانکی", CASH: "نقدی", WALLET: "کیف پول", CREDIT: "اعتباری", DEBIT: "نقدی / برداشت", PREPAID: "پیش‌پرداخت" };
export function MoneyModulePage({ title, children, fallback = "/money", testID }: { title: string; children: ReactNode; fallback?: string; testID?: string }) {
  const router = useRouter();
  return <NovaPage testID={testID} style={styles.page}><View {...(Platform.OS === "web" ? { dir: "rtl" as const } : {})} style={styles.stack}>
    <PageHeader title={title} onBack={() => router.canGoBack() ? router.back() : router.replace(fallback as never)} />{children}
  </View></NovaPage>;
}
export function MoneyRecordSummary({ record }: { record: MoneyRecord }) {
  return <CardSurface style={styles.card}>
    <Typography variant="cardTitle" align="right">{record.name ?? "نام در دسترس نیست"}</Typography>
    <StatusBadge status={record.active === true ? "success" : "neutral"} label={record.active === true ? "فعال در نوا" : record.active === false ? "آرشیوشده در نوا" : "وضعیت نامشخص"} />
    <Typography align="right">نوع: {typeTitles[record.type ?? ""] ?? "نامشخص"}</Typography>
    {record.kind === "accounts" ? <>
      {record.bank ? <Typography align="right">بانک / ارائه‌دهنده: {record.bank}</Typography> : <Typography align="right">اطلاعات ارائه‌دهنده در دسترس نیست</Typography>}
      <Typography variant="bodySmall" align="right">موجودی دفتر نوا؛ نه وجه قابل برداشت بانک</Typography>
      <MoneyAmount value={formatHomeMoney(record.balance, record.currency)} />
      <Typography align="right">شناسه پوشیده: {record.maskedNumber}</Typography>
    </> : <Typography accessibilityLabel="شماره پوشیده کارت" align="right">{maskedCard(record.last4)}</Typography>}
  </CardSurface>;
}
export function RecordDates({ record }: { record: MoneyRecord }) {
  return <CardSurface style={styles.card}>
    <Typography align="right">تاریخ ثبت: {formatHomeDate(record.createdAt)}</Typography>
    <Typography align="right">آخرین ویرایش رکورد: {formatHomeDate(record.updatedAt)}</Typography>
  </CardSurface>;
}
export function MoneyRecordsState({ state, retry, children }: { state: ResourceState<MoneyRecord>; retry: () => void; children: (rows: MoneyRecord[]) => ReactNode }) {
  if (state.status === "loading") return <LoadingState title="در حال دریافت اطلاعات" />;
  if (state.status === "error") return <ErrorState title="دریافت اطلاعات ممکن نشد" message="رکورد ممکن است در دسترس نباشد یا اتصال برقرار نباشد." action="تلاش دوباره" onAction={retry} />;
  if (state.status === "unavailable") return <EmptyState title="نشست معتبر در دسترس نیست" message="برای دریافت داده‌های خود دوباره وارد شوید." />;
  if (!state.data.length) return <EmptyState title="رکورد فعالی ثبت نشده است" message="این فهرست فقط رکوردهای فعال ثبت‌شده در نوا را نشان می‌دهد." />;
  return <>{children(state.data)}</>;
}
export const listRoute = (kind: RecordKind) => `/money/${kind}`;
export const styles = StyleSheet.create({ page: { paddingTop: spacing.xl }, stack: { gap: layout.sectionRhythm }, card: { padding: spacing.xl, gap: spacing.lg }, choices: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md } });
