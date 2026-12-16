import { useLocalSearchParams } from "expo-router";
import { TransactionDetail } from "../../../components/features/transactions/TransactionDetail";
export default function TransactionDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const value = typeof id === "string" ? id : "";
  return <TransactionDetail key={value} id={value} />;
}
