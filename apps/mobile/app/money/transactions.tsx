import { useLocalSearchParams } from "expo-router";
import { TransactionList } from "../../components/features/transactions/TransactionList";
import { MoneyModulePage } from "../../components/features/money/MoneyModuleUI";
import { ErrorState } from "../../components/ui/nova";
import { readTransactionRouteFilters } from "../../utils/categoriesCashFlow";
export default function TransactionsScreen() {
  const params = useLocalSearchParams();
  try {
    const filters = readTransactionRouteFilters(params);
    return <TransactionList key={JSON.stringify(filters)} initialFilters={filters} />;
  } catch {
    return (
      <MoneyModulePage title="تراکنش‌ها">
        <ErrorState
          title="فیلتر مسیر معتبر نیست"
          message="از حساب، دسته‌بندی یا جریان نقدی دوباره وارد شوید."
        />
      </MoneyModulePage>
    );
  }
}
