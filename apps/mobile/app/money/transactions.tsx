import { useLocalSearchParams } from "expo-router";
import { TransactionList } from "../../components/features/transactions/TransactionList";
import { validRecordId } from "../../utils/accountsCards";
export default function TransactionsScreen() {
  const { accountId } = useLocalSearchParams<{ accountId?: string | string[] }>();
  const value = validRecordId(accountId) ? accountId : "";
  return <TransactionList key={value} initialAccount={value} />;
}
