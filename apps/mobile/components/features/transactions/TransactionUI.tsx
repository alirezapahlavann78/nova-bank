import type { ReactNode } from "react";
import { View } from "react-native";
import {
  CardSurface,
  Typography,
  MoneyAmount,
  LoadingState,
  Skeleton,
  ErrorState,
  EmptyState,
} from "../../ui/nova";
import { formatHomeDate } from "../../../utils/homeFinance";
import {
  displayTransactionAmount,
  transactionTypeTitles,
  type CategoryOption,
  type TransactionRecord,
  type TransactionState,
} from "../../../utils/transactions";
import { styles } from "../money/MoneyModuleUI";
export function TransactionStateView<T>({
  state,
  retry,
  children,
}: {
  state: TransactionState<T>;
  retry: () => void;
  children: (data: T) => ReactNode;
}) {
  if (state.status === "loading")
    return (
      <View style={styles.stack}>
        <LoadingState title="در حال دریافت تراکنش‌ها" />
        <Skeleton height={96} />
        <Skeleton height={96} />
      </View>
    );
  if (state.status === "error")
    return (
      <ErrorState
        title="دریافت تراکنش ممکن نشد"
        message="اتصال یا دسترسی به رکورد را بررسی کنید؛ جزئیات خطای سرور نمایش داده نمی‌شود."
        action="تلاش دوباره"
        onAction={retry}
      />
    );
  if (state.status === "unavailable")
    return (
      <EmptyState
        title="داده در دسترس نیست"
        message="برای دریافت رکوردهای خود، نشست معتبر لازم است."
      />
    );
  if (state.status !== "ready") return null;
  return <>{children(state.data)}</>;
}
export function TransactionSummary({
  record,
  categories,
}: {
  record: TransactionRecord;
  categories: CategoryOption[] | null;
}) {
  const category = categories?.find((item) => item.id === record.categoryId);
  return (
    <CardSurface style={styles.card}>
      <Typography variant="cardTitle" align="right">
        {record.description ?? "شرح ثبت نشده"}
      </Typography>
      <Typography align="right">
        {transactionTypeTitles[record.type ?? ""] ?? "نوع تراکنش نامشخص"}
      </Typography>
      <MoneyAmount
        value={displayTransactionAmount(record)}
        tone={
          record.amount !== null && record.amount >= 0
            ? record.type === "INCOME"
              ? "positive"
              : record.type === "EXPENSE"
                ? "negative"
                : "default"
            : "default"
        }
      />
      {record.amount !== null && record.amount < 0 ? (
        <Typography align="right">
          مبلغ منفیِ ثبت‌شده؛ علامت اصلی حفظ شده و از نوع تراکنش استنتاج نشده است.
        </Typography>
      ) : null}
      <Typography align="right">حساب: {record.account ?? "در دسترس نیست"}</Typography>
      <Typography align="right">
        دسته‌بندی: {category?.name ?? "در فهرست دسته‌های متعلق به شما در دسترس نیست"}
      </Typography>
      <Typography align="right">{formatHomeDate(record.date, true)}</Typography>
      <Typography variant="caption" align="right">
        رکورد دفتر نوا؛ وضعیت تسویه یا انجام بانکی در قرارداد موجود نیست.
      </Typography>
    </CardSurface>
  );
}
