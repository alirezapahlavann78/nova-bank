import { useState } from "react";
import { View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Button, CardSurface, EmptyState, ErrorState, Input, Typography } from "../../ui/nova";
import {
  useMoneyLocale,
  useOwnedCategories,
  usePeriodActivity,
} from "../../../hooks/useCategoriesCashFlow";
import {
  cashPeriod,
  readCashSelection,
  displayPeriod,
  precedingPeriod,
  filteredTransactionsRoute,
  type CashPeriod,
  type PeriodRange,
} from "../../../utils/categoriesCashFlow";
import { EMPTY_FILTERS } from "../../../utils/transactions";
import { MoneyInsightsPage, InsightsState } from "./MoneyInsightsUI";
import { CategoryRows } from "./CategoryRows";
import { styles } from "../money/MoneyModuleUI";
const PERIODS = ["week", "month", "last-month", "three-months", "custom"] as const;
const periodNames = {
  week: ["این هفته تا امروز", "This week to date"],
  month: ["این ماه شمسی تا امروز", "This Jalali month to date"],
  "last-month": ["ماه شمسی قبل", "Last Jalali month"],
  "three-months": ["سه ماه شمسی تا امروز", "Three Jalali months to date"],
  custom: ["بازه دلخواه", "Custom range"],
};
export function CashFlowScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [initial] = useState(() => {
    try {
      return readCashSelection(params, new Date());
    } catch {
      return null;
    }
  });
  const { label, english } = useMoneyLocale();
  const align = english ? "left" : "right";
  const [period, setPeriod] = useState<CashPeriod>(initial?.period ?? "month");
  const [range, setRange] = useState<PeriodRange | null>(initial?.range ?? null);
  const [draft, setDraft] = useState<PeriodRange>({ from: "", to: "" });
  const [customOpen, setCustomOpen] = useState(false);
  const [error, setError] = useState(!initial);
  const activity = usePeriodActivity(range);
  const categories = useOwnedCategories();
  const select = (value: CashPeriod) => {
    if (value === "custom") {
      setCustomOpen(true);
      setDraft(range ?? { from: "", to: "" });
      setError(false);
      return;
    }
    try {
      const next = cashPeriod(value, new Date());
      router.setParams({ period: value, ...next });
      setRange(next);
      setPeriod(value);
      setCustomOpen(false);
      setError(false);
    } catch {
      setError(true);
    }
  };
  const navigate = (type = "", selectedRange = range) => {
    if (selectedRange)
      router.push(filteredTransactionsRoute({ ...EMPTY_FILTERS, ...selectedRange, type }) as never);
  };
  let previous: PeriodRange | null = null;
  if (range) {
    try {
      previous = precedingPeriod(range);
    } catch {
      /* outside supported modern Tehran date range */
    }
  }
  return (
    <MoneyInsightsPage title={label("جریان نقدی", "Cash flow")} testID="cash-flow">
      <CardSurface style={styles.card}>
        <Typography variant="sectionTitle" align={align}>
          {label("دوره انتخاب‌شده", "Selected period")}
        </Typography>
        {PERIODS.map((value) => (
          <Button
            key={value}
            label={label(periodNames[value][0], periodNames[value][1])}
            variant={value === period ? "primary" : "secondary"}
            onPress={() => select(value)}
          />
        ))}
        {customOpen ? (
          <View style={styles.stack}>
            <Input
              label={label("از تاریخ شمسی", "From Jalali date")}
              helper={label("۱۴۰۵/۰۹/۰۱؛ از سال ۱۴۰۲", "1405/09/01; from year 1402")}
              textDirection="ltr"
              maxLength={10}
              value={draft.from}
              onChangeText={(from) => setDraft((value) => ({ ...value, from }))}
            />
            <Input
              label={label("تا تاریخ شمسی", "To Jalali date")}
              helper={label("شامل پایان روز تهران", "Includes the end of the Tehran day")}
              textDirection="ltr"
              maxLength={10}
              value={draft.to}
              onChangeText={(to) => setDraft((value) => ({ ...value, to }))}
            />
            <Button
              label={label("اعمال بازه", "Apply range")}
              onPress={() => {
                try {
                  const next = cashPeriod("custom", new Date(), draft);
                  router.setParams({ period: "custom", ...next });
                  setRange(next);
                  setPeriod("custom");
                  setCustomOpen(false);
                  setError(false);
                } catch {
                  setError(true);
                }
              }}
            />
            <Button
              label={label("انصراف", "Cancel")}
              variant="secondary"
              onPress={() => {
                setCustomOpen(false);
                setError(false);
              }}
            />
          </View>
        ) : null}
        {error ? (
          <Typography align={align} accessibilityRole="alert">
            {label(
              "بازه معتبر شمسی از ۱۴۰۲ تا ۱۴۹۹ با شروع پیش از پایان وارد کنید؛ بازه قبلی تغییر نکرده است.",
              "Enter valid Jalali dates in 1402–1499, start no later than end. The previous applied range is unchanged."
            )}
          </Typography>
        ) : null}
        {range ? (
          <Typography align={align} testID="cash-flow-period">
            {displayPeriod(range, english)}
          </Typography>
        ) : (
          <ErrorState title={label("دوره قابل تعیین نیست", "Period unavailable")} />
        )}
        <Typography variant="caption" align={align}>
          {label(
            "تمام پیوندها و تعداد فعالیت، همین بازه اعمال‌شده با مرز روز تهران را دارند؛ بازه‌های جاری تا امروز هستند.",
            "All links and activity counts use this applied range with Tehran day boundaries; current periods run through today."
          )}
        </Typography>
        <Button
          label={label("به‌روزرسانی داده‌های بازه", "Refresh period data")}
          variant="secondary"
          onPress={() => {
            if (period !== "custom") select(period);
            activity.retry();
            categories.retry();
          }}
        />
      </CardSurface>
      <Button variant="primary" label={label("گزارش اصلاح‌شده با تفکیک ارز", "Corrected currency-separated reports")} onPress={() => router.push("/money/reports" as never)} />
      <InsightsState state={activity.state} retry={activity.retry}>
        {(count) =>
          count === 0 ? (
            <EmptyState
              title={label(
                "تراکنشی در این بازه ثبت نشده است",
                "No transactions recorded in this period"
              )}
              message={label(
                "پاسخ موفق فهرست تراکنش‌ها؛ مبلغ گزارش همچنان در دسترس نیست و صفر فرض نمی‌شود.",
                "Successful transaction-list response; report amounts remain unavailable, not assumed zero."
              )}
            />
          ) : (
            <CardSurface style={styles.card}>
              <Typography variant="cardTitle" align={align}>
                {label(
                  "داده جزئی؛ فقط تعداد رکوردهای دفتر نوا",
                  "Partial data: Nova ledger record count only"
                )}
              </Typography>
              <Typography align={align}>
                {new Intl.NumberFormat(english ? "en-US" : "fa-IR").format(count)}{" "}
                {label(
                  "تراکنش در پاسخ سرور؛ شامل انتقال‌ها، نه جمع مبالغ یا تأیید بانکی.",
                  "transactions in the server count, including transfers; not a monetary total or bank confirmation."
                )}
              </Typography>
            </CardSurface>
          )
        }
      </InsightsState>
      <CardSurface style={styles.card} testID="cash-flow-financial-unavailable">
        <Typography variant="sectionTitle" align={align}>
          {label(
            "درآمد، هزینه و خالص جریان نقدی در دسترس نیست",
            "Income, expense and net cash flow unavailable"
          )}
        </Typography>
        <Typography align={align}>
          {label(
            "گزارش فعلی مبالغ ارزهای مختلف را بدون تفکیک جمع می‌کند؛ تبدیل ارز و فرض تومان انجام نمی‌شود. مبلغ صفر یا خالص تخمینی نمایش داده نمی‌شود.",
            "Current reports combine amounts across currencies without separation. No currency conversion or toman assumption is made. No zero or estimated net is displayed."
          )}
        </Typography>
        <Button
          label={label("تراکنش‌های درآمد این بازه", "Income transactions in this period")}
          disabled={!range}
          onPress={() => navigate("INCOME")}
        />
        <Button
          label={label("تراکنش‌های هزینه این بازه", "Expense transactions in this period")}
          disabled={!range}
          variant="secondary"
          onPress={() => navigate("EXPENSE")}
        />
        <Button
          label={label("همه تراکنش‌های این بازه", "All transactions in this period")}
          disabled={!range}
          variant="tertiary"
          onPress={() => navigate()}
        />
      </CardSurface>
      <CardSurface style={styles.card}>
        <Typography variant="sectionTitle" align={align}>
          {label("روند و مقایسه مالی در دسترس نیست", "Financial trend and comparison unavailable")}
        </Typography>
        <Typography align={align}>
          {label(
            "ارز، کامل‌بودن داده و مرز روزِ گزارش روند تضمین نشده است؛ نمودار یا درصد تغییر ساختگی نمایش داده نمی‌شود.",
            "Trend currency, completeness and day boundaries are not guaranteed. No fabricated chart or percentage change is displayed."
          )}
        </Typography>
        {previous ? (
          <>
            <Typography align={align}>
              {label(
                "بازه قبلی هم‌طول؛ فقط مرور تراکنش‌ها، نه مقایسه مبالغ",
                "Previous equal-length range: transaction browsing only, not a money comparison"
              )}
              : {displayPeriod(previous, english)}
            </Typography>
            <Button
              label={label("مرور تراکنش‌های بازه قبلی", "Browse previous-range transactions")}
              variant="secondary"
              onPress={() => navigate("", previous)}
            />
          </>
        ) : null}
      </CardSurface>
      <CardSurface style={styles.card}>
        <Typography variant="sectionTitle" align={align}>
          {label("تفکیک مبلغ دسته‌ها در دسترس نیست", "Weighted category breakdown unavailable")}
        </Typography>
        <Typography align={align}>
          {label(
            "فهرست زیر همه دسته‌های متعلق به شماست، نه دسته‌های دارای خرج در این دوره. فقط پیوند مرور تراکنش‌های همان بازه است؛ مبلغ، سهم یا رتبه‌بندی ندارد.",
            "Below are all your categories, not categories known to have spending in this period. Links browse this period only; there are no amounts, shares or rankings."
          )}
        </Typography>
        <InsightsState state={categories.state} retry={categories.retry}>
          {(rows) => (
            <CategoryRows
              rows={rows}
              disabled={!range}
              financialDisclaimer={false}
              open={(row) => {
                if (range)
                  router.push(
                    filteredTransactionsRoute({
                      ...EMPTY_FILTERS,
                      ...range,
                      categoryId: row.id,
                    }) as never
                  );
              }}
            />
          )}
        </InsightsState>
        <Button
          label={label("همه دسته‌بندی‌ها", "All categories")}
          variant="secondary"
          disabled={!range}
          onPress={() => {
            if (range)
              router.push(`/money/categories?${new URLSearchParams(range).toString()}` as never);
          }}
        />
      </CardSurface>
    </MoneyInsightsPage>
  );
}
