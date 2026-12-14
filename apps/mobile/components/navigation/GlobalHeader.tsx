import { usePathname, useRouter } from "expo-router";
import { View, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { IconButton, Typography } from "../ui";
import { useAuth } from "../../hooks/useAuth";
import { useTheme } from "../../theme";

export function GlobalHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const { user } = useAuth();
  if (pathname === "/home" || pathname === "/dashboard" || pathname === "/ai") return null;
  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: theme.background[0] }]}>
      <View style={styles.header}>
        <IconButton icon="person-circle-outline" accessibilityLabel="پروفایل" color={theme.tint} onPress={() => router.push("/profile" as never)} />
        <View style={styles.identity}>
          <Typography variant="caption" color={theme.textMuted} align="right">نوا بانک</Typography>
          <Typography variant="body" numberOfLines={1} align="right">{user?.firstName || "کاربر نوا"}</Typography>
        </View>
        <View style={styles.actions}>
          <IconButton icon="search-outline" accessibilityLabel="جست‌وجو" color={theme.textPrimary} onPress={() => router.push("/search" as never)} />
          <IconButton icon="notifications-outline" accessibilityLabel="اعلان‌ها" color={theme.textPrimary} onPress={() => router.push("/notifications" as never)} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { zIndex: 2 },
  header: { minHeight: 64, paddingHorizontal: 16, flexDirection: "row", alignItems: "center" },
  identity: { flex: 1, alignItems: "flex-end", gap: 2 },
  actions: { flexDirection: "row", alignItems: "center", gap: 2 },
});
