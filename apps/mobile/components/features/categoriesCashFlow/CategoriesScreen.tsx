import { View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Button, CardSurface, ErrorState, Typography } from "../../ui/nova";
import { useMoneyLocale, useOwnedCategories } from "../../../hooks/useCategoriesCashFlow";
import {
  CATEGORY_KINDS,
  displayPeriod,
  filterCategories,
  filteredTransactionsRoute,
  readTransactionRouteFilters,
} from "../../../utils/categoriesCashFlow";
import { EMPTY_FILTERS } from "../../../utils/transactions";
import { validRecordId } from "../../../utils/accountsCards";
import { MoneyInsightsPage, InsightsState } from "./MoneyInsightsUI";
import { CategoryRows } from "./CategoryRows";
import { styles } from "../money/MoneyModuleUI";
export function CategoriesScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const resource = useOwnedCategories();
  const { label, english } = useMoneyLocale();
  const align = english ? "left" : "right";
  const kind = params.kind === "INCOME" || params.kind === "EXPENSE" ? params.kind : "";
  const selected = validRecordId(params.selected) ? params.selected : "";
  let period = { ...EMPTY_FILTERS };
  let invalid = false;
  try {
    period = readTransactionRouteFilters({ from: params.from, to: params.to });
    if (params.kind !== undefined && !["", "INCOME", "EXPENSE"].includes(params.kind as string))
      invalid = true;
  } catch {
    invalid = true;
  }
  return (
    <MoneyInsightsPage title={label("دسته‌بندی‌ها", "Categories")} testID="categories-list">
      {invalid ? (
        <ErrorState
          title={label("فیلتر مسیر معتبر نیست", "Invalid route filter")}
          action={label("پاک‌کردن فیلترها", "Clear filters")}
          onAction={() => router.replace("/money/categories" as never)}
        />
      ) : (
        <>
          <CardSurface style={styles.card}>
            {period.from && period.to ? (
              <Typography align={align}>
                {label("بازه مرور تراکنش‌ها: ", "Transaction browsing range: ")}
                {displayPeriod({ from: period.from, to: period.to }, english)}
              </Typography>
            ) : null}
            <Typography align={align}>
              {label(
                "فقط دسته‌های متعلق به شما؛ فیلتر نوع روی پاسخ کامل فهرست اعمال می‌شود، نه یک صفحه تراکنش.",
                "Only your categories. Type filtering uses the complete category list, not an incomplete transaction page."
              )}
            </Typography>
            <Button
              label={label("همه دسته‌ها", "All categories")}
              variant={!kind ? "primary" : "secondary"}
              onPress={() => router.setParams({ kind: "", selected: "" })}
            />
            {CATEGORY_KINDS.map((type) => (
              <Button
                key={type}
                label={type === "INCOME" ? label("درآمد", "Income") : label("هزینه", "Expense")}
                variant={kind === type ? "primary" : "secondary"}
                onPress={() => router.setParams({ kind: type, selected: "" })}
              />
            ))}
            <Button
              variant="tertiary"
              label={label("به‌روزرسانی دسته‌ها", "Refresh categories")}
              onPress={resource.retry}
            />
          </CardSurface>
          <InsightsState state={resource.state} retry={resource.retry}>
            {(rows) => (
              <>
                {(!kind ? [...CATEGORY_KINDS, "UNKNOWN"] : [kind]).map((type) => {
                  const group =
                    type === "UNKNOWN"
                      ? rows.filter((row) => row.type === null)
                      : filterCategories(rows, type);
                  if (!kind && type === "UNKNOWN" && !group.length) return null;
                  return (
                    <View key={type} style={styles.stack}>
                      <Typography variant="sectionTitle" align={align}>
                        {type === "INCOME"
                          ? label("دسته‌های درآمد", "Income categories")
                          : type === "EXPENSE"
                            ? label("دسته‌های هزینه", "Expense categories")
                            : label("نوع نامشخص", "Unknown type")}
                      </Typography>
                      <CategoryRows
                        rows={group}
                        selected={selected}
                        open={(row) => {
                          router.setParams({ selected: row.id });
                          router.push(
                            filteredTransactionsRoute({ ...period, categoryId: row.id }) as never
                          );
                        }}
                      />
                    </View>
                  );
                })}
              </>
            )}
          </InsightsState>
        </>
      )}
      <Typography variant="caption" align={align}>
        {label(
          "جست‌وجو، برچسب، ویرایش و حذف قرارداد قابل‌استفاده ندارند. ایجاد دسته در این صفحه ارائه نمی‌شود؛ اعتبارسنجی سرور نیازمند تکمیل است.",
          "Search, tags, edit and delete have no usable contracts. Creation is not offered here; server validation needs completion."
        )}
      </Typography>
      <Button
        variant="secondary"
        label={label("جریان نقدی", "Cash flow")}
        onPress={() => router.push("/money/cash-flow" as never)}
      />
    </MoneyInsightsPage>
  );
}
