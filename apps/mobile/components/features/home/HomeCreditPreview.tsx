import { View } from "react-native";
import { CardSurface, MoneyAmount, Typography } from "../../ui/nova";
import type { HomeDashboard } from "../../../hooks/useHomeDashboard";
import { formatHomeMoney } from "../../../utils/homeFinance";
import { HomeFinanceSection, homeFinanceStyles as styles } from "./HomeFinanceSection";
const statuses: Record<string, string> = {
  ACTIVE: "فعال",
  APPROVED: "تأییدشده",
  COMPLETED: "تسویه‌شده",
  DEFAULTED: "نکول‌شده",
  CANCELLED: "لغوشده",
};
export function HomeCreditPreview({ resource }: { resource: HomeDashboard["loans"] }) {
  return (
    <View style={styles.stack}>
      <Typography variant="caption" align="right">
        امتیاز رسمی اعتبارسنجی در دسترس نیست؛ مانده هر وام جداگانه نمایش داده می‌شود.
      </Typography>
      <HomeFinanceSection
        id="credit-preview"
        title="وام‌های ثبت‌شده"
        route="/credit/loans"
        resource={resource}
      >
        {(data) => (
          <>
            {data.slice(0, 3).map((loan) => (
              <CardSurface key={loan.id} style={styles.card}>
                <Typography variant="cardTitle" align="right">
                  {loan.name ?? "نام محصول ثبت نشده"}
                </Typography>
                <Typography variant="bodySmall" align="right">
                  مانده ثبت‌شده · {statuses[loan.status ?? ""] ?? "وضعیت نامشخص"}
                </Typography>
                <MoneyAmount value={formatHomeMoney(loan.remaining, loan.currency)} />
              </CardSurface>
            ))}
          </>
        )}
      </HomeFinanceSection>
    </View>
  );
}
