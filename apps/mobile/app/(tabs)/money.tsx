import { DomainShell } from "../../components/navigation/DomainShell";

export default function MoneyTab() {
  return <DomainShell inTab title="پول" subtitle="مشاهده و مدیریت اطلاعات مالی شما" icon="wallet-outline" actions={[
    { label: "حساب‌ها", route: "/money/accounts", icon: "wallet-outline" },
    { label: "کارت‌ها", route: "/money/cards", icon: "card-outline" },
    { label: "تراکنش‌ها", route: "/money/transactions", icon: "receipt-outline" },
    { label: "گزارش‌ها", route: "/money/reports", icon: "stats-chart-outline" },
  ]} />;
}
