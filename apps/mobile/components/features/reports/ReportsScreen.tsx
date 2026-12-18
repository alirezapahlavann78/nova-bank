import { useCallback, useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import {
  Button,
  CardSurface,
  EmptyState,
  Input,
  MoneyAmount,
  ProgressBar,
  Typography,
} from "../../ui/nova";
import { MoneyInsightsPage, InsightsState } from "../categoriesCashFlow/MoneyInsightsUI";
import { styles } from "../money/MoneyModuleUI";
import { useMoneyLocale } from "../../../hooks/useCategoriesCashFlow";
import { useTransactionResource } from "../../../hooks/useTransactions";
import {
  cashPeriod,
  validatePeriod,
  displayPeriod,
  filteredTransactionsRoute,
  type CashPeriod,
} from "../../../utils/categoriesCashFlow";
import { EMPTY_FILTERS, jalaliBoundary } from "../../../utils/transactions";
import { formatHomeMoney } from "../../../utils/homeFinance";
import {
  parseFinancialReport,
  type ReportSelection,
  type FinancialReport,
} from "../../../utils/financialReports";
import { getFinancialReport } from "../../../services/financialReports";
function reportStart(): ReportSelection {
  return { ...cashPeriod("month", new Date()), currency: "IRT", granularity: "day" };
}
export function ReportsScreen() {
  const router = useRouter();
  const { label, english } = useMoneyLocale();
  const align = english ? "left" : "right";
  const [selection, setSelection] = useState<ReportSelection>(reportStart);
  const [draft, setDraft] = useState(selection);
  const [error, setError] = useState(false);
  const load = useCallback((token: string) => getFinancialReport(token, selection), [selection]);
  const parse = useCallback((raw: unknown) => parseFinancialReport(raw, selection), [selection]);
  const resource = useTransactionResource(JSON.stringify(selection), load, parse);
  const preset = (period: CashPeriod) => {
    const range = cashPeriod(period, new Date());
    const next = { ...selection, ...range };
    setSelection(next);
    setDraft(next);
    setError(false);
  };
  const navigate = (type = "", categoryId = "") =>
    router.push(
      filteredTransactionsRoute({
        ...EMPTY_FILTERS,
        from: selection.from,
        to: selection.to,
        type,
        categoryId,
      }) as never
    );
  const numeric = (value: number | null) =>
    value === null
      ? label("در دسترس نیست", "Unavailable")
      : formatHomeMoney(value, selection.currency);
  const overview = (value: FinancialReport["overview"], title: string) => (
    <CardSurface style={styles.card}>
      <Typography variant="cardTitle" align={align}>
        {title}
      </Typography>
      <Typography align={align}>{label("درآمد", "Income")}</Typography>
      <MoneyAmount value={numeric(value.income)} />
      <Typography align={align}>{label("هزینه", "Expense")}</Typography>
      <MoneyAmount value={numeric(value.expense)} />
      <Typography align={align}>{label("خالص جریان نقدی", "Net cash flow")}</Typography>
      <MoneyAmount value={numeric(value.net)} />
      {value.status !== "complete" ? (
        <Typography align={align}>
          {value.status === "empty"
            ? label(
                "بدون رکورد؛ مبلغ ناموجود، نه صفر فرضی",
                "No records; missing amounts, not assumed zero"
              )
            : label("داده ناقص؛ جمع معتبر در دسترس نیست", "Partial data; valid totals unavailable")}
        </Typography>
      ) : null}
    </CardSurface>
  );
  return (
    <MoneyInsightsPage
      title={label("گزارش‌های مالی", "Financial reports")}
      testID="financial-reports"
    >
      <Typography align={align}>
        {label(
          "گزارش دفتر نوا؛ نه تأیید تسویه بانکی. ارزها هرگز با هم جمع یا تبدیل نمی‌شوند.",
          "Nova ledger report, not bank settlement. Currencies are never combined or converted."
        )}
      </Typography>
      <CardSurface style={styles.card}>
        <Typography variant="sectionTitle" align={align}>
          {label("دوره و ارز", "Period and currency")}
        </Typography>
        <View style={styles.choices}>
          {(
            [
              ["week", "این هفته", "This week"],
              ["month", "این ماه شمسی", "This Jalali month"],
              ["last-month", "ماه قبل", "Last month"],
              ["three-months", "سه ماه", "Three months"],
            ] as const
          ).map(([key, fa, en]) => (
            <Button
              key={key}
              variant="secondary"
              label={label(fa, en)}
              onPress={() => preset(key)}
            />
          ))}
        </View>
        <Input
          label={label("از تاریخ شمسی", "From Jalali date")}
          value={draft.from}
          maxLength={10}
          textDirection="ltr"
          onChangeText={(from) => setDraft((value) => ({ ...value, from }))}
        />
        <Input
          label={label("تا تاریخ شمسی", "To Jalali date")}
          helper={label(
            "۱۴۰۲ تا ۱۴۹۹؛ حداکثر ۳۶۶ روز با مقایسه قبلی معتبر",
            "1402–1499; maximum 366 days with supported prior comparison"
          )}
          value={draft.to}
          maxLength={10}
          textDirection="ltr"
          onChangeText={(to) => setDraft((value) => ({ ...value, to }))}
        />
        <View style={styles.choices}>
          {(
            [
              ["IRT", "تومان"],
              ["USD", "دلار آمریکا"],
              ["EUR", "یورو"],
            ] as const
          ).map(([currency, name]) => (
            <Button
              key={currency}
              label={english ? currency : name}
              variant={draft.currency === currency ? "primary" : "secondary"}
              onPress={() => setDraft((value) => ({ ...value, currency }))}
            />
          ))}
        </View>
        <Typography align={align}>
          {label(
            "ریال IRR در مدل فعلی پشتیبانی نمی‌شود؛ تبدیل ریال/تومان انجام نمی‌شود.",
            "IRR is unsupported by the current model; no Rial/Toman conversion."
          )}
        </Typography>
        <View style={styles.choices}>
          {(
            [
              ["day", "روزانه", "Daily"],
              ["month", "ماهانه شمسی", "Jalali monthly"],
            ] as const
          ).map(([granularity, fa, en]) => (
            <Button
              key={granularity}
              label={label(fa, en)}
              variant={draft.granularity === granularity ? "primary" : "secondary"}
              onPress={() => setDraft((value) => ({ ...value, granularity }))}
            />
          ))}
        </View>
        <Button
          label={label("اعمال دوره و ارز", "Apply period and currency")}
          onPress={() => {
            try {
              const range = validatePeriod(draft);
              const span =
                Date.parse(jalaliBoundary(range.to, true)) -
                Date.parse(jalaliBoundary(range.from)) +
                1;
              if (
                span > 366 * 86400000 ||
                Date.parse(jalaliBoundary(range.from)) - span <
                  Date.parse(jalaliBoundary("1402/01/01"))
              )
                throw new Error("Invalid report range");
              setSelection({ ...draft, ...range });
              setError(false);
            } catch {
              setError(true);
            }
          }}
        />
        {error ? (
          <Typography align={align} accessibilityRole="alert">
            {label(
              "دوره نامعتبر؛ انتخاب اعمال‌شده تغییر نکرد.",
              "Invalid period; applied selection unchanged."
            )}
          </Typography>
        ) : null}
        <Typography align={align}>
          {displayPeriod(selection, english)} · {selection.currency}
        </Typography>
        <Button
          variant="tertiary"
          label={label("به‌روزرسانی گزارش", "Refresh report")}
          onPress={resource.retry}
        />
      </CardSurface>
      {resource.state.status === "error" ? (
        <CardSurface style={styles.card}>
          <Typography align={align}>
            {label(
              "گزارش در دسترس نیست: بازه/سقف ۱۰هزار رکورد یا دسترسی و پشتیبانی قرارداد نسخه ۱ سرور را بررسی کنید. گزارش قدیمی یا مبلغ حدسی جایگزین نمی‌شود.",
              "Report unavailable: check the range, 10,000-record cap, access and server version-1 contract support. No legacy report or estimated amount is substituted."
            )}
          </Typography>
        </CardSurface>
      ) : null}
      <InsightsState state={resource.state} retry={resource.retry}>
        {(report) => (
          <View style={styles.stack}>
            {report.overview.status === "empty" ? (
              <EmptyState
                title={label(
                  "رکوردی در این دوره و ارز نیست",
                  "No records for this period and currency"
                )}
              />
            ) : null}
            {overview(report.overview, label("نمای کلی دوره", "Period overview"))}
            <CardSurface style={styles.card}>
              <Typography variant="sectionTitle" align={align}>
                {label(
                  "روند جریان نقدی؛ روز/ماه شمسی تهران",
                  "Cash-flow trend; Tehran Jalali day/month"
                )}
              </Typography>
              <Typography variant="caption" align={align}>
                {label(
                  "میله‌ها مقیاس مشترک محاسبه‌شده در سرور برای همین دوره و ارز دارند؛ روزهای بی‌رکورد بدون مقدارند.",
                  "Bars use a shared server-computed scale for this period and currency. Empty days have no values."
                )}
              </Typography>
              {report.trend.map((point) => (
                <View key={point.period} style={styles.card}>
                  <Typography align={align}>
                    {point.period.replace(/\d/g, (d) => (english ? d : "۰۱۲۳۴۵۶۷۸۹"[Number(d)]))}
                  </Typography>
                  <Typography align={align}>
                    {label("درآمد", "Income")}: {numeric(point.income)} ·{" "}
                    {label("هزینه", "Expense")}: {numeric(point.expense)} · {label("خالص", "Net")}:{" "}
                    {numeric(point.net)}
                  </Typography>
                  {point.incomeWidth !== null ? (
                    <ProgressBar
                      progress={point.incomeWidth}
                      tone="positive"
                      label={label("درآمد", "Income")}
                      accessibilityLabel={`${point.period} ${numeric(point.income)}`}
                    />
                  ) : null}
                  {point.expenseWidth !== null ? (
                    <ProgressBar
                      progress={point.expenseWidth}
                      tone="negative"
                      label={label("هزینه", "Expense")}
                      accessibilityLabel={`${point.period} ${numeric(point.expense)}`}
                    />
                  ) : null}
                </View>
              ))}
            </CardSurface>
            <CardSurface style={styles.card}>
              <Typography variant="sectionTitle" align={align}>
                {label(
                  "تفکیک دسته‌ها؛ سهم در نوع و ارز انتخاب‌شده",
                  "Categories: shares within selected type and currency"
                )}
              </Typography>
              {!report.categories.length ? (
                <Typography align={align}>
                  {label(
                    "دسته‌ای برای درآمد/هزینه این بازه نیست",
                    "No income/expense categories in this period"
                  )}
                </Typography>
              ) : (
                report.categories.map((item, index) => (
                  <View key={index} style={styles.card}>
                    <Typography align={align}>
                      {item.category
                        ? english
                          ? item.category.nameEn
                          : item.category.name
                        : label(
                            "دسته ناموجود یا غیرمجاز",
                            "Unavailable or unauthorized category"
                          )}{" "}
                      ·{" "}
                      {item.type === "INCOME"
                        ? label("درآمد", "Income")
                        : label("هزینه", "Expense")}
                    </Typography>
                    <MoneyAmount value={numeric(item.amount)} />
                    {item.percentage !== null ? (
                      <ProgressBar
                        progress={item.percentage}
                        value={`${new Intl.NumberFormat(english ? "en" : "fa", { maximumFractionDigits: 1 }).format(item.percentage)}٪`}
                      />
                    ) : null}
                    {item.category ? (
                      <Button
                        variant="secondary"
                        label={label(
                          "مرور تراکنش‌های دسته (همه ارزها)",
                          "Browse category transactions (all currencies)"
                        )}
                        onPress={() => navigate(item.type, item.category!.id)}
                      />
                    ) : null}
                  </View>
                ))
              )}
            </CardSurface>
            <Typography align={align}>
              {label("مقایسه با بازه قبلی هم‌طول", "Comparison with previous equal-length period")}:{" "}
              {displayPeriod(report.period.previous, english)}
            </Typography>
            {overview(
              report.comparison.previous,
              label("دوره قبلی؛ همان ارز", "Previous period; same currency")
            )}
            <CardSurface style={styles.card}>
              <Typography align={align}>
                {label("تغییر خالص", "Net change")}: {numeric(report.comparison.netChange)}
              </Typography>
              <Typography variant="caption" align={align}>
                {label(
                  "فیلتر ارز در فهرست تراکنش‌ها پشتیبانی نمی‌شود؛ پیوندها همان تاریخ/نوع را با همه ارزها باز می‌کنند.",
                  "Transaction lists do not support a currency filter; links retain dates/type but show all currencies."
                )}
              </Typography>
              <Button
                variant="secondary"
                label={label("مرور درآمدها (همه ارزها)", "Browse income (all currencies)")}
                onPress={() => navigate("INCOME")}
              />
              <Button
                variant="secondary"
                label={label("مرور هزینه‌ها (همه ارزها)", "Browse expenses (all currencies)")}
                onPress={() => navigate("EXPENSE")}
              />
            </CardSurface>
          </View>
        )}
      </InsightsState>
    </MoneyInsightsPage>
  );
}
