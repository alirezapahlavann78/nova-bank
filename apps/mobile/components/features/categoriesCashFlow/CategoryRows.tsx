import { View } from "react-native";
import { Button, CardSurface, EmptyState, NovaIcon, Typography } from "../../ui/nova";
import { useMoneyLocale } from "../../../hooks/useCategoriesCashFlow";
import { categoryName, type CategoryRecord } from "../../../utils/categoriesCashFlow";
import { styles } from "../money/MoneyModuleUI";
export function CategoryRows({
  rows,
  selected,
  open,
  financialDisclaimer = true,
  disabled = false,
}: {
  rows: CategoryRecord[];
  selected?: string;
  open: (row: CategoryRecord) => void;
  financialDisclaimer?: boolean;
  disabled?: boolean;
}) {
  const { english, label } = useMoneyLocale();
  const align = english ? "left" : "right";
  if (!rows.length)
    return (
      <EmptyState
        title={label("دسته‌ای در این فهرست نیست", "No categories in this list")}
        message={label(
          "فهرست متعلق به شما با موفقیت دریافت شد؛ دسته‌های سیستمی عمومی در این قرارداد بازگردانده نمی‌شوند.",
          "Your list loaded successfully. Shared system categories are not returned by this contract."
        )}
      />
    );
  return (
    <View style={styles.stack}>
      {rows.map((row) => (
        <CardSurface key={row.id} style={styles.card} testID={`category-${row.id}`}>
          <NovaIcon name={row.icon} size="lg" />
          <Typography variant="cardTitle" align={align}>
            {categoryName(row, english)}
          </Typography>
          <Typography align={align}>
            {row.type === "INCOME"
              ? label("درآمد", "Income")
              : row.type === "EXPENSE"
                ? label("هزینه", "Expense")
                : label("نوع نامشخص", "Unknown type")}
          </Typography>
          <Typography variant="caption" align={align}>
            {row.active === false
              ? label(
                  "رکورد غیرفعال نوا؛ سوابق قابل بررسی است",
                  "Inactive Nova record; history can still be inspected"
                )
              : row.active === true
                ? label("فعال در نوا", "Active in Nova")
                : label("وضعیت رکورد نامشخص", "Record status unknown")}
          </Typography>
          {financialDisclaimer ? (
            <Typography variant="caption" align={align}>
              {label(
                "مجموع، درصد و تعداد تراکنش در قرارداد فهرست دسته‌ها موجود نیست؛ صفر فرض نمی‌شود.",
                "Category totals, percentages and transaction counts are unavailable in the category-list contract; not assumed zero."
              )}
            </Typography>
          ) : null}
          <Button
            disabled={disabled}
            variant={selected === row.id ? "primary" : "secondary"}
            label={label(
              `تراکنش‌های ${categoryName(row)}`,
              `Transactions for ${categoryName(row, true)}`
            )}
            onPress={() => open(row)}
          />
        </CardSurface>
      ))}
    </View>
  );
}
