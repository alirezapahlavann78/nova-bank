import { View } from "react-native";
import { CardSurface, SectionHeader, Typography } from "../../ui/nova";
import { useTheme } from "../../../theme";
import type { HomeDashboard } from "../../../hooks/useHomeDashboard";
import { homeFinanceStyles as styles } from "./HomeFinanceSection";

export function HomeFinancialOverview({ accounts }: { accounts: HomeDashboard["accounts"] }) {
  const theme = useTheme();
  const state = accounts.state;
  return (
    <View testID="home-financial-overview" style={styles.stack}>
      <SectionHeader title="نمای مالی شما" />
      <CardSurface testID="home-financial-unavailable" style={styles.card}>
        <Typography variant="cardTitle" align="right">
          مجموع وجوه قابل برداشت در دسترس نیست
        </Typography>
        <Typography variant="bodySmall" color={theme.textSecondary} align="right">
          موجودی هر حساب، رکورد ثبت‌شده در نوا است؛ نه کل دارایی یا موجودی قابل برداشت بانک. این
          وضعیت به معنی صفر بودن موجودی یا نبود تراکنش نیست.
        </Typography>
        <Typography variant="body" align="right">
          {state.status === "ready" && state.data.every((account) => account.active === true)
            ? `حساب‌های فعال ثبت‌شده: ${new Intl.NumberFormat("fa-IR").format(state.data.length)}`
            : "تعداد حساب‌های فعال هنوز تأیید نشده است."}
        </Typography>
        <Typography variant="caption" color={theme.textSecondary} align="right">
          ارزها تبدیل یا با یکدیگر جمع نمی‌شوند؛ اتصال و همگام‌سازی بانک تأیید نشده است.
        </Typography>
      </CardSurface>
    </View>
  );
}
