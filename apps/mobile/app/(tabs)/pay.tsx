import { DomainShell } from "../../components/navigation/DomainShell";

export default function PayTab() {
  return <DomainShell inTab title="پرداخت" subtitle="شروع یک پرداخت یا مشاهده سابقه پرداخت‌ها" icon="card-outline" actions={[
    { label: "ارسال پول", route: "/pay/send", icon: "arrow-forward-outline" },
    { label: "انتقال بین حساب‌ها", route: "/pay/transfer", icon: "swap-horizontal-outline" },
    { label: "ذی‌نفعان", route: "/pay/beneficiaries", icon: "people-outline" },
    { label: "تاریخچه پرداخت", route: "/pay/history", icon: "receipt-outline" },
  ]} />;
}
