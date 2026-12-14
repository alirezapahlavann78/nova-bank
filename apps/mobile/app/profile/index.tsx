import { DomainShell } from "../../components/navigation/DomainShell";

export default function ProfileScreen() {
  return <DomainShell title="پروفایل" subtitle="تنظیمات حساب و دسترسی‌های نوا" icon="person-circle-outline" actions={[
    { label: "تنظیمات اعلان‌ها", route: "/notifications/preferences", icon: "notifications-outline" },
    { label: "اعلان‌ها", route: "/notifications", icon: "notifications-outline" },
  ]} />;
}
