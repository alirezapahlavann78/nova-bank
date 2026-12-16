import { useRouter } from "expo-router";
import { validRecordId } from "../../../utils/accountsCards";
import { Button, CardSurface, MoneyAmount, Typography } from "../../ui/nova";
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
  const router = useRouter();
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
            حداکثر سه حساب؛ همه رکوردهای فعال در بخش حساب‌ها در دسترس‌اند.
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
              {validRecordId(account.id) ? <Button variant="tertiary" label="جزئیات حساب" onPress={() => router.push(`/money/accounts/${account.id}` as never)} /> : null}
            </CardSurface>
          ))}
        </>
      )}
    </HomeFinanceSection>
  );
}
