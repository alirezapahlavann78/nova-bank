import { useRouter } from "expo-router";
import { DomainShell } from "../../components/navigation/DomainShell";

export default function ProfileScreen() {
  const router = useRouter();
  return <DomainShell title="پروفایل" subtitle="تنظیمات حساب و دسترسی‌های نوا" icon="person-circle-outline" onBack={() => router.back()} actions={[
    { label: "تنظیمات اعلان‌ها", route: "/notifications/preferences", icon: "notifications-outline" },
    { label: "اعلان‌ها", route: "/notifications", icon: "notifications-outline" },
  ]} />;
}
