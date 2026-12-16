import { CardSurface, MoneyAmount, Typography } from "../../ui/nova";
import type { HomeDashboard } from "../../../hooks/useHomeDashboard";
import { formatHomeDate, formatTransactionAmount } from "../../../utils/homeFinance";
import { HomeFinanceSection, homeFinanceStyles as styles } from "./HomeFinanceSection";
const types: Record<string, string> = {
  INCOME: "درآمد",
  EXPENSE: "هزینه",
  TRANSFER: "انتقال؛ بدون علامت درآمد یا هزینه",
};
export function HomeRecentTransactions({ resource }: { resource: HomeDashboard["transactions"] }) {
  return (
    <HomeFinanceSection
      id="recent-transactions"
      title="تراکنش‌های اخیر"
      route="/money/transactions"
      resource={resource}
    >
      {(data) => (
        <>
          <Typography variant="caption" align="right">
            پنج تراکنش اخیر ثبت‌شده؛ نه کل گردش مالی. صفحه تفصیلی تراکنش‌ها هنوز در حال آماده‌سازی
            است.
          </Typography>
          {data.map((transaction) => (
            <CardSurface key={transaction.id} style={styles.card}>
              <Typography variant="cardTitle" align="right">
                {transaction.description ?? "شرح ثبت نشده"}
              </Typography>
              <Typography variant="bodySmall" align="right">
                {types[transaction.type ?? ""] ?? "نوع تراکنش نامشخص"} ·{" "}
                {transaction.account ?? "حساب نامشخص"}
              </Typography>
              <MoneyAmount
                value={formatTransactionAmount(transaction)}
                tone={
                  transaction.type === "INCOME"
                    ? "positive"
                    : transaction.type === "EXPENSE"
                      ? "negative"
                      : "default"
                }
              />
              <Typography variant="caption" align="right">
                {formatHomeDate(transaction.date)}
              </Typography>
            </CardSurface>
          ))}
        </>
      )}
    </HomeFinanceSection>
  );
}
