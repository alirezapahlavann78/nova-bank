import { CardSurface, MoneyAmount, ProgressBar, Typography } from "../../ui/nova";
import type { HomeDashboard } from "../../../hooks/useHomeDashboard";
import { formatHomeDate, formatHomeMoney } from "../../../utils/homeFinance";
import { HomeFinanceSection, homeFinanceStyles as styles } from "./HomeFinanceSection";
export function HomeGoalsSection({ resource }: { resource: HomeDashboard["goals"] }) {
  return (
    <HomeFinanceSection id="goals" title="هدف‌ها" route="/grow/goals" resource={resource}>
      {(data) =>
        data.slice(0, 3).map((goal) => (
          <CardSurface key={goal.id} style={styles.card}>
            <Typography variant="cardTitle" align="right">
              {goal.name ?? "نام هدف ثبت نشده"}
            </Typography>
            <Typography variant="caption" align="right">
              پیشرفت ثبت‌شده در نوا؛ نه موجودی حساب پس‌انداز
            </Typography>
            <Typography variant="bodySmall" align="right">
              مبلغ ثبت‌شده
            </Typography>
            <MoneyAmount value={formatHomeMoney(goal.current, goal.currency)} />
            <Typography variant="bodySmall" align="right">
              مبلغ هدف
            </Typography>
            <MoneyAmount value={formatHomeMoney(goal.target, goal.currency)} />
            {goal.percentage !== null ? (
              <ProgressBar
                progress={goal.percentage}
                value={`${new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 1 }).format(goal.percentage)}٪`}
                accessibilityLabel="پیشرفت ثبت‌شده هدف"
              />
            ) : (
              <Typography align="right">درصد پیشرفت در دسترس نیست</Typography>
            )}
            <Typography variant="caption" align="right">
              تاریخ هدف: {formatHomeDate(goal.date)}
            </Typography>
          </CardSurface>
        ))
      }
    </HomeFinanceSection>
  );
}
