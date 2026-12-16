import { useCallback, useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { Button, CardSurface, EmptyState, Input, Typography } from "../../ui/nova";
import { MoneyModulePage, styles } from "../money/MoneyModuleUI";
import { useMoneyRecords } from "../../../hooks/useMoneyRecords";
import { useTransactionResource } from "../../../hooks/useTransactions";
import { getTransactionCategories, getTransactionPage } from "../../../services/transactions";
import {
  EMPTY_FILTERS,
  TRANSACTION_TYPES,
  groupTransactions,
  parseCategories,
  parseTransactionPage,
  transactionQuery,
  transactionTypeTitles,
  type TransactionFilters,
} from "../../../utils/transactions";
import { TransactionStateView, TransactionSummary } from "./TransactionUI";
export function TransactionList({ initialFilters = EMPTY_FILTERS }: { initialFilters?: TransactionFilters }) {
  const router = useRouter();
  const [filters, setFilters] = useState<TransactionFilters>({
    ...EMPTY_FILTERS,
    ...initialFilters,
  });
  const [draft, setDraft] = useState(filters);
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const accounts = useMoneyRecords("accounts");
  const categories = useTransactionResource(
    "transaction-categories",
    getTransactionCategories,
    parseCategories
  );
  const load = useCallback(
    (token: string) => getTransactionPage(token, filters, page),
    [filters, page]
  );
  const parse = useCallback(
    (raw: unknown, owner: string) => parseTransactionPage(raw, owner, page),
    [page]
  );
  const resource = useTransactionResource(JSON.stringify({ filters, page }), load, parse);
  const set = (field: keyof TransactionFilters, value: string) => {
    setDraft((previous) => ({ ...previous, [field]: value }));
    setError(null);
  };
  const apply = () => {
    try {
      transactionQuery(draft, 1);
      setFilters({ ...draft });
      setPage(1);
      setError(null);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "فیلتر معتبر نیست.");
    }
  };
  const reset = () => {
    setFilters({ ...EMPTY_FILTERS });
    setDraft({ ...EMPTY_FILTERS });
    setPage(1);
    setError(null);
  };
  const ownedCategories = categories.state.status === "ready" ? categories.state.data : null;
  const active = Object.values(filters).some(Boolean);
  return (
    <MoneyModulePage title="تراکنش‌ها" testID="transactions-list">
      <Typography align="right">
        رکوردهای دفتر نوا؛ جدیدترین تاریخ ابتدا. جست‌وجوی متن، وضعیت و بازه مبلغ پشتیبانی نمی‌شوند.
      </Typography>
      <Button
        label={filtersOpen ? "بستن فیلترها" : "نمایش فیلترها"}
        variant="secondary"
        onPress={() => setFiltersOpen((value) => !value)}
      />
      {filtersOpen ? (
        <CardSurface style={styles.card}>
          <Typography variant="sectionTitle" align="right">
            فیلترهای سمت سرور
          </Typography>
          <View style={styles.choices}>
            <Button
              label="همه انواع"
              variant={!draft.type ? "primary" : "secondary"}
              onPress={() => set("type", "")}
            />
            {TRANSACTION_TYPES.map((type) => (
              <Button
                key={type}
                label={transactionTypeTitles[type]}
                variant={draft.type === type ? "primary" : "secondary"}
                onPress={() => set("type", type)}
              />
            ))}
          </View>
          <Typography align="right">حساب مرتبط</Typography>
          <Button
            label="همه حساب‌ها"
            variant={!draft.accountId ? "primary" : "secondary"}
            onPress={() => set("accountId", "")}
          />
          {accounts.state.status === "ready" ? (
            accounts.state.data.map((account) => (
              <Button
                key={account.id}
                label={account.name ?? "حساب بدون نام"}
                variant={draft.accountId === account.id ? "primary" : "secondary"}
                onPress={() => set("accountId", account.id)}
              />
            ))
          ) : (
            <Typography align="right">
              انتخاب حساب تا دریافت فهرست متعلق به شما در دسترس نیست.
            </Typography>
          )}
          <Button variant="tertiary" label="به‌روزرسانی گزینه‌های حساب" onPress={accounts.retry} />
          <Typography align="right">دسته‌بندی متعلق به شما</Typography>
          <Button
            label="همه دسته‌ها"
            variant={!draft.categoryId ? "primary" : "secondary"}
            onPress={() => set("categoryId", "")}
          />
          {ownedCategories?.map((category) => (
            <Button
              key={category.id}
              label={category.name ?? "دسته بدون نام"}
              variant={draft.categoryId === category.id ? "primary" : "secondary"}
              onPress={() => set("categoryId", category.id)}
            />
          ))}
          {!ownedCategories ? (
            <Typography align="right">گزینه‌های دسته‌بندی هنوز در دسترس نیستند.</Typography>
          ) : !ownedCategories.length ? (
            <Typography align="right">دسته‌ای در فهرست متعلق به شما ثبت نشده است.</Typography>
          ) : null}
          <Button
            variant="tertiary"
            label="به‌روزرسانی گزینه‌های دسته"
            onPress={categories.retry}
          />
          <Input
            label="از تاریخ شمسی"
            helper="۱۴۰۵/۰۹/۰۱ — از سال ۱۴۰۲؛ شروع روز تهران"
            value={draft.from}
            onChangeText={(value) => set("from", value)}
            textDirection="ltr"
            maxLength={10}
          />
          <Input
            label="تا تاریخ شمسی"
            helper="۱۴۰۵/۰۹/۳۰ — شامل پایان روز تهران"
            value={draft.to}
            onChangeText={(value) => set("to", value)}
            textDirection="ltr"
            maxLength={10}
          />
          {error ? (
            <Typography align="right" accessibilityRole="alert">
              {error}
            </Typography>
          ) : null}
          <Button label="اعمال فیلترها" onPress={apply} />
          <Button label="پاک‌کردن فیلترها" variant="secondary" onPress={reset} />
        </CardSurface>
      ) : null}
      <CardSurface style={styles.card}>
        <Typography align="right">
          فیلتر فعال:{" "}
          {active
            ? [
                filters.type ? transactionTypeTitles[filters.type] : "",
                filters.accountId
                  ? `حساب: ${accounts.state.status === "ready" ? (accounts.state.data.find((item) => item.id === filters.accountId)?.name ?? "حساب انتخاب‌شده یا آرشیوشده") : "انتخاب‌شده"}`
                  : "",
                filters.categoryId
                  ? `دسته: ${ownedCategories?.find((item) => item.id === filters.categoryId)?.name ?? "انتخاب‌شده"}`
                  : "",
                filters.from
                  ? `از ${filters.from.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)])}`
                  : "",
                filters.to ? `تا ${filters.to.replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[Number(d)])}` : "",
              ]
                .filter(Boolean)
                .join(" · ")
            : "ندارد"}
        </Typography>
        <Typography variant="caption" align="right">
          گزینه‌ها ابتدا پیش‌نویس‌اند؛ با «اعمال فیلترها» درخواست جدید ارسال می‌شود.
        </Typography>
        <Button label="به‌روزرسانی تراکنش‌ها" variant="secondary" onPress={resource.retry} />
      </CardSurface>
      <TransactionStateView state={resource.state} retry={resource.retry}>
        {(result) => (
          <View style={styles.stack}>
            {!result.data.length ? (
              <EmptyState
                title={
                  active
                    ? "تراکنشی با فیلترهای انتخاب‌شده یافت نشد"
                    : "تراکنشی در این صفحه ثبت نشده است"
                }
                message="داده دریافت شد؛ برای تغییرات هم‌زمان فهرست را به‌روز یا به صفحه اول برگردید."
              />
            ) : (
              groupTransactions(result.data).map((group, index) => (
                <View key={`${group.label}/${index}`} style={styles.stack}>
                  <Typography variant="sectionTitle" align="right">
                    {group.label}
                  </Typography>
                  {group.rows.map((record) => (
                    <View key={record.id} style={styles.card}>
                      <TransactionSummary record={record} categories={ownedCategories} />
                      <Button
                        label="جزئیات تراکنش"
                        variant="secondary"
                        onPress={() => router.push(`/money/transactions/${record.id}` as never)}
                      />
                    </View>
                  ))}
                </View>
              ))
            )}
            <Typography align="right">
              صفحه {new Intl.NumberFormat("fa-IR").format(page)}؛ صفحه‌بندی بر اساس پاسخ سرور، بدون
              محاسبه جمع مبالغ.
            </Typography>
            <Typography variant="caption" align="right">
              ثبت هم‌زمان ممکن است مرز صفحات را تغییر دهد؛ برای تازه‌سازی از صفحه اول شروع کنید.
            </Typography>
            <View style={styles.choices}>
              <Button
                label="صفحه قبل"
                variant="secondary"
                disabled={page <= 1}
                onPress={() => setPage((value) => Math.max(1, value - 1))}
              />
              <Button
                label="صفحه بعد"
                variant="secondary"
                disabled={page >= result.totalPages}
                onPress={() => setPage((value) => value + 1)}
              />
              <Button
                label="صفحه اول"
                variant="tertiary"
                onPress={() => {
                  setPage(1);
                  resource.retry();
                }}
              />
            </View>
          </View>
        )}
      </TransactionStateView>
      <Typography align="right">
        ایجاد، تغییر مبلغ/تاریخ و حذف تا رفع محدودیت‌های یکپارچگی موجودی در backend فعال نیستند. حذف
        رکورد، برگشت وجه بانکی نیست. فقط ویرایش شرح در جزئیات پشتیبانی می‌شود.
      </Typography>
    </MoneyModulePage>
  );
}
