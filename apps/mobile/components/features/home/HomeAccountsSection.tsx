import { CardSurface, MoneyAmount, Typography } from "../../ui/nova";
import type { HomeDashboard } from "../../../hooks/useHomeDashboard";
import { formatHomeMoney } from "../../../utils/homeFinance";
import { HomeFinanceSection, homeFinanceStyles as styles } from "./HomeFinanceSection";
const types: Record<string, string> = {
  BANK: "بانکی",
  CASH: "نقدی",
  WALLET: "کیف پول",
  CREDIT: "اعتباری",
};
export function HomeAccountsSection({ resource }: { resource: HomeDashboard["accounts"] }) {
  return (
    <HomeFinanceSection
      id="accounts"
      title="حساب‌های ثبت‌شده"
      route="/money/accounts"
      resource={resource}
    >
      {(data) => (
        <>
          <Typography variant="caption" align="right">
            حداکثر سه حساب؛ صفحه تفصیلی حساب‌ها هنوز در حال آماده‌سازی است.
          </Typography>
          {data.slice(0, 3).map((account) => (
            <CardSurface key={account.id} style={styles.card}>
              <Typography variant="cardTitle" align="right">
                {account.name ?? "نام حساب در دسترس نیست"}
              </Typography>
              <Typography variant="bodySmall" align="right">
                {account.bank ?? "ارائه‌دهنده در دسترس نیست"} ·{" "}
                {types[account.type ?? ""] ?? "نوع نامشخص"}
              </Typography>
              <Typography variant="caption" align="right">
                موجودی ثبت‌شده ·{" "}
                {account.active === true
                  ? "فعال"
                  : account.active === false
                    ? "غیرفعال"
                    : "وضعیت نامشخص"}
              </Typography>
              <MoneyAmount value={formatHomeMoney(account.balance, account.currency)} />
            </CardSurface>
          ))}
        </>
      )}
    </HomeFinanceSection>
  );
}
