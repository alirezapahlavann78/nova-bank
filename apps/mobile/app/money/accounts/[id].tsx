import { useLocalSearchParams } from "expo-router";
import { MoneyRecordDetail } from "../../../components/features/money/MoneyRecordDetail";
export default function DetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  const value = typeof id === "string" ? id : "";
  return <MoneyRecordDetail key={value} kind="accounts" id={value} />;
}
