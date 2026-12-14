import { DomainShell } from "../../components/navigation/DomainShell";

export default function GrowTab() {
  return <DomainShell inTab title="رشد" subtitle="اهداف، بودجه‌ها و سرمایه‌گذاری‌های شما" icon="trending-up-outline" actions={[
    { label: "اهداف", route: "/grow/goals", icon: "flag-outline" },
    { label: "بودجه‌ها", route: "/grow/budgets", icon: "pie-chart-outline" },
    { label: "پرتفوی", route: "/grow/portfolio", icon: "analytics-outline" },
    { label: "تحلیل ثروت", route: "/grow/wealth-analytics", icon: "bar-chart-outline" },
  ]} />;
}
