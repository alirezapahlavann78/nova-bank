import { View, Text, ScrollView, Pressable, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  GradientBackground,
  GlassSurface,
  GlassIconButton,
  GlassPill,
  GlassCard,
  SectionHeader,
} from "../../components/ui";
import { useAuth } from "../../hooks/useAuth";
import { useTheme } from "../../theme";
import { fontFamily } from "../../components/AppTypography";

type QuickAction = {
  label: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
  route?: string;
  tint: string;
};

const QUICK_ACTIONS: QuickAction[] = [
  { label: "تحلیل مالی", icon: "stats-chart", route: "/analytics", tint: "#7c3aed" },
  { label: "سرمایه‌گذاری", icon: "trending-up", route: "/investments", tint: "#0d9488" },
  { label: "پرداخت‌ها", icon: "card", route: "/payments", tint: "#0891b2" },
  { label: "بودجه‌ها", icon: "pie-chart", route: "/budgets", tint: "#7c3aed" },
  { label: "اهداف", icon: "flag", route: "/goals", tint: "#f59e0b" },
  { label: "اعلان‌ها", icon: "notifications", route: "/notifications", tint: "#ef4444" },
];

function LegacyDashboardScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const theme = useTheme();

  const displayName = user?.firstName || user?.phone || "کاربر نوابانک";
  const initials = (user?.firstName?.[0] ?? "ن") + (user?.lastName?.[0] ?? "");

  return (
    <GradientBackground ambient="objects">
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + 12,
          paddingBottom: 120,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: 20,
            marginBottom: 18,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <GlassSurface
              radius="pill"
              intensity={55}
              style={{ width: 46, height: 46, alignItems: "center", justifyContent: "center" }}
            >
              <Text style={{ color: theme.tint, fontWeight: "800", fontSize: 16 }}>{initials}</Text>
            </GlassSurface>
            <View>
              <Text style={{ fontSize: 12.5, color: theme.textMuted }}>خوش آمدید</Text>
              <Text style={{ fontSize: 16, fontWeight: "800", color: theme.textPrimary }}>
                {displayName}
              </Text>
            </View>
          </View>

          <View style={{ flexDirection: "row", gap: 10 }}>
            <GlassIconButton
              icon="notifications-outline"
              onPress={() => router.push("/notifications")}
            />
            <GlassIconButton icon="log-out" onPress={logout} />
          </View>
        </View>

        <View style={{ paddingHorizontal: 20 }}>
          <View style={{ overflow: "hidden", borderRadius: 20 }}>
            <LinearGradient
              colors={["#7c3aed", "#4f46e5"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ padding: 22 }}
            >
              <View
                pointerEvents="none"
                style={{
                  position: "absolute",
                  top: -60,
                  right: -30,
                  width: 180,
                  height: 180,
                  borderRadius: 90,
                  backgroundColor: "rgba(255,255,255,0.18)",
                }}
              />

              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Text style={{ color: "rgba(255,255,255,0.85)", fontSize: 13.5 }}>موجودی کل</Text>
                <Ionicons name="eye-outline" size={18} color="rgba(255,255,255,0.85)" />
              </View>

              <Text
                style={{
                  color: "#ffffff",
                  fontSize: 34,
                  fontWeight: "800",
                  marginTop: 10,
                  letterSpacing: 0.5,
                }}
              >
                ‎— ۰ تومان
              </Text>

              <View style={{ flexDirection: "row", gap: 10, marginTop: 20 }}>
                <Pressable style={{ flex: 1 }} onPress={() => router.push("/payments/new")}>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                      paddingVertical: 11,
                      borderRadius: 12,
                      backgroundColor: "rgba(255,255,255,0.22)",
                      borderWidth: 1,
                      borderColor: "rgba(255,255,255,0.3)",
                    }}
                  >
                    <Ionicons name="add" size={17} color="#fff" />
                    <Text style={{ color: "#fff", fontWeight: "700", fontSize: 13.5 }}>واریز</Text>
                  </View>
                </Pressable>

                <Pressable style={{ flex: 1 }} onPress={() => router.push("/payments/new")}>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                      paddingVertical: 11,
                      borderRadius: 12,
                      backgroundColor: "rgba(255,255,255,0.22)",
                      borderWidth: 1,
                      borderColor: "rgba(255,255,255,0.3)",
                    }}
                  >
                    <Ionicons name="swap-horizontal" size={17} color="#fff" />
                    <Text style={{ color: "#fff", fontWeight: "700", fontSize: 13.5 }}>انتقال</Text>
                  </View>
                </Pressable>
              </View>
            </LinearGradient>
          </View>
        </View>

        <View style={{ flexDirection: "row", gap: 8, paddingHorizontal: 20, marginTop: 18 }}>
          <GlassPill icon="shield-checkmark" tint="#10b981">
            امن
          </GlassPill>
          <GlassPill icon="flash" tint="#f59e0b">
            فعال
          </GlassPill>
          <GlassPill icon="star" tint="#7c3aed">
            نسخه آزمایشی
          </GlassPill>
        </View>

        <View style={{ paddingHorizontal: 20, marginTop: 26 }}>
          <SectionHeader title="دسترسی سریع" />

          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
            {QUICK_ACTIONS.map((action) => (
              <GlassCard
                key={action.label}
                style={{ width: "47.5%", padding: 16, minHeight: 100 }}
                onPress={() => action.route && router.push(action.route as never)}
              >
                <View
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 14,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: `${action.tint}22`,
                    borderWidth: 1,
                    borderColor: `${action.tint}44`,
                  }}
                >
                  <Ionicons name={action.icon} size={20} color={action.tint} />
                </View>
                <Text
                  style={{
                    marginTop: 12,
                    fontSize: 14.5,
                    fontWeight: "700",
                    color: theme.textPrimary,
                  }}
                >
                  {action.label}
                </Text>
              </GlassCard>
            ))}
          </View>
        </View>

        <View style={{ paddingHorizontal: 20, marginTop: 26 }}>
          <SectionHeader
            title="فعالیت اخیر"
            action="همه"
            onAction={() => router.push("/payments")}
          />
          <GlassCard style={{ padding: 20 }}>
            <View style={{ alignItems: "center", paddingVertical: 14 }}>
              <Ionicons name="receipt-outline" size={30} color={theme.iconMuted} />
              <Text style={{ color: theme.textSecondary, marginTop: 10, fontSize: 14 }}>
                هنوز تراکنشی ثبت نشده است
              </Text>
            </View>
          </GlassCard>
        </View>
      </ScrollView>
    </GradientBackground>
  );
}

void LegacyDashboardScreen;

function HomeSectionHeader({ title, action, onPress }: { title: string; action?: string; onPress?: () => void }) {
  const theme = useTheme();
  return (
    <View style={homeStyles.sectionHeader}>
      <Text style={[homeStyles.sectionTitle, { color: theme.textPrimary }]}>{title}</Text>
      {action ? <Pressable onPress={onPress} style={homeStyles.sectionAction}><Text style={{ color: theme.tint, fontFamily: fontFamily.semiBold }}>{action}</Text><Ionicons name="chevron-back" size={16} color={theme.tint} /></Pressable> : null}
    </View>
  );
}

function HomeMetric({ icon, label, color }: { icon: React.ComponentProps<typeof Ionicons>["name"]; label: string; color: string }) {
  const theme = useTheme();
  return (
    <GlassSurface radius="card" intensity={42} style={homeStyles.metric}>
      <View style={[homeStyles.metricIcon, { backgroundColor: `${color}25` }]}><Ionicons name={icon} size={20} color={color} /></View>
      <Text style={[homeStyles.metricLabel, { color: theme.textMuted }]}>{label}</Text>
      <Text style={[homeStyles.metricValue, { color: theme.textPrimary }]}>—</Text>
      <Text style={[homeStyles.metricUnit, { color: theme.textSecondary }]}>داده‌ای ثبت نشده</Text>
      <Text style={[homeStyles.metricTrend, { color: theme.textMuted }]}>− بدون تغییر</Text>
    </GlassSurface>
  );
}

export default function DashboardScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const name = user?.firstName || "کاربر نوا";
  const initials = `${user?.firstName?.[0] ?? "ن"}${user?.lastName?.[0] ?? ""}`;

  return (
    <GradientBackground>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[homeStyles.content, { paddingTop: insets.top + 18, paddingBottom: 120 }]}>
        <View style={homeStyles.header}>
          <View style={homeStyles.identity}>
            <GlassSurface radius="pill" intensity={55} style={homeStyles.avatar}><Text style={[homeStyles.avatarText, { color: theme.tint }]}>{initials}</Text></GlassSurface>
            <View><Text style={[homeStyles.welcome, { color: theme.textMuted }]}>خوش آمدید</Text><Text style={[homeStyles.name, { color: theme.textPrimary }]}>{name}</Text></View>
          </View>
          <View style={homeStyles.headerActions}>
            <Pressable accessibilityRole="button" accessibilityLabel="جست‌وجو" onPress={() => router.push("/search" as never)} style={homeStyles.headerButton}><Ionicons name="search-outline" size={31} color={theme.textPrimary} /></Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="اعلان‌ها" onPress={() => router.push("/notifications" as never)} style={homeStyles.headerButton}><Ionicons name="notifications-outline" size={30} color={theme.textPrimary} /></Pressable>
          </View>
        </View>

        <View style={homeStyles.balanceShadow}>
          <LinearGradient colors={[theme.tint, "#4338ca", "#312e81"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={homeStyles.balanceCard}>
            <View pointerEvents="none" style={homeStyles.balanceOrb} />
            <View style={homeStyles.balanceTop}><Text style={homeStyles.balanceLabel}>موجودی کل</Text><Ionicons name="eye-outline" size={21} color="#fff" /></View>
            <View style={homeStyles.balanceAmountRow}><Text style={homeStyles.balanceAmount}>—</Text><Text style={homeStyles.currency}>تومان</Text><View style={homeStyles.wallet}><Ionicons name="wallet-outline" size={35} color="#fff" /></View></View>
            <View style={homeStyles.actionsRow}>
              <Pressable onPress={() => router.push("/pay/send" as never)} style={homeStyles.balanceButton}><Ionicons name="add" size={25} color="#fff" /><Text style={homeStyles.buttonText}>واریز</Text></Pressable>
              <Pressable onPress={() => router.push("/pay/send" as never)} style={homeStyles.balanceButton}><Ionicons name="swap-horizontal" size={25} color="#fff" /><Text style={homeStyles.buttonText}>انتقال</Text></Pressable>
            </View>
          </LinearGradient>
        </View>

        <View style={homeStyles.pills}><GlassPill icon="shield-checkmark" tint={theme.success}>امن</GlassPill><GlassPill icon="flash" tint={theme.warning}>فعال</GlassPill><GlassPill icon="star" tint={theme.tint}>نسخه آزمایشی</GlassPill></View>

        <GlassSurface radius="card" intensity={48} style={homeStyles.scoreCard}>
          <View style={homeStyles.scoreCopy}><View style={homeStyles.scoreTitleRow}><Text style={[homeStyles.scoreTitle, { color: theme.textPrimary }]}>امتیاز اعتباری شما</Text><Ionicons name="information-circle-outline" size={20} color={theme.textMuted} /></View><Text style={[homeStyles.scoreValue, { color: theme.textPrimary }]}>—</Text><Text style={[homeStyles.scoreBand, { color: theme.textSecondary }]}>داده‌ای در دسترس نیست</Text><View style={[homeStyles.divider, { backgroundColor: theme.divider }]} /><Text style={[homeStyles.scoreNote, { color: theme.textSecondary }]}>پس از تکمیل اطلاعات مالی نمایش داده می‌شود</Text></View>
          <View style={homeStyles.gauge}><View style={[homeStyles.gaugeTrack, { borderColor: `${theme.tint}35` }]} /><View style={[homeStyles.gaugeArc, { borderColor: theme.tint }]} /><View style={[homeStyles.needle, { backgroundColor: theme.textPrimary }]} /><View style={[homeStyles.gaugeDot, { backgroundColor: theme.textPrimary }]} /></View>
        </GlassSurface>

        <View style={homeStyles.shortcutSection}>
          <Text style={[homeStyles.shortcutTitle, { color: theme.textPrimary }]}>دسترسی سریع</Text>
          <View style={homeStyles.shortcutGrid}>
            {[
              ["اهداف", "flag-outline", "/goals"],
              ["بودجه‌بندی", "pie-chart-outline", "/budgets"],
              ["اعلان‌ها", "notifications-outline", "/notifications"],
              ["تحلیل مالی", "bar-chart-outline", "/analytics"],
              ["هشدارها", "warning-outline", "/notifications"],
            ].map(([label, icon, route]) => (
              <Pressable key={label} onPress={() => router.push(route as never)} style={homeStyles.shortcut}>
                <View style={[homeStyles.shortcutIcon, { backgroundColor: `${theme.tint}20` }]}><Ionicons name={icon as React.ComponentProps<typeof Ionicons>["name"]} size={19} color={theme.tint} /></View>
                <Text numberOfLines={1} style={[homeStyles.shortcutText, { color: theme.textPrimary }]}>{label}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={homeStyles.section}><HomeSectionHeader title="نگاهی به وضعیت مالی" action="همه" onPress={() => router.push("/money" as never)} /><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={homeStyles.metrics}><HomeMetric icon="pie-chart" label="پس‌انداز" color="#06b6d4" /><HomeMetric icon="bar-chart" label="هزینه‌ها" color="#2563eb" /><HomeMetric icon="trending-up" label="درآمد ماهانه" color="#c084fc" /></ScrollView></View>

        <View style={homeStyles.section}><HomeSectionHeader title="تراکنش‌های اخیر" action="همه" onPress={() => router.push("/pay/history" as never)} /><GlassSurface radius="card" intensity={42} style={homeStyles.transactions}><View style={homeStyles.transaction}><View style={[homeStyles.transactionIcon, { backgroundColor: `${theme.tint}22` }]}><Ionicons name="receipt-outline" size={22} color={theme.tint} /></View><View style={homeStyles.transactionCopy}><Text style={[homeStyles.transactionTitle, { color: theme.textPrimary }]}>تراکنشی ثبت نشده</Text><Text style={[homeStyles.transactionMeta, { color: theme.textMuted }]}>پس از انجام اولین تراکنش اینجا نمایش داده می‌شود</Text></View><Text style={[homeStyles.transactionAmount, { color: theme.textMuted }]}>—</Text></View></GlassSurface></View>
      </ScrollView>
    </GradientBackground>
  );
}

const homeStyles = StyleSheet.create({
  content: { paddingHorizontal: 20 }, header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }, identity: { flexDirection: "row", alignItems: "center", gap: 12 }, avatar: { width: 58, height: 58, alignItems: "center", justifyContent: "center" }, avatarText: { fontFamily: fontFamily.extraBold, fontSize: 20 }, welcome: { fontFamily: fontFamily.regular, fontSize: 13 }, name: { fontFamily: fontFamily.extraBold, fontSize: 21 }, headerActions: { flexDirection: "row", gap: 8 }, headerButton: { width: 44, height: 44, alignItems: "center", justifyContent: "center" }, balanceShadow: { borderRadius: 28, shadowColor: "#312e81", shadowOpacity: 0.32, shadowRadius: 22, shadowOffset: { width: 0, height: 12 }, elevation: 7 }, balanceCard: { minHeight: 266, borderRadius: 28, padding: 22, overflow: "hidden" }, balanceOrb: { position: "absolute", width: 220, height: 220, borderRadius: 110, right: -70, top: -76, backgroundColor: "rgba(255,255,255,0.14)" }, balanceTop: { flexDirection: "row", gap: 10, alignItems: "center" }, balanceLabel: { color: "rgba(255,255,255,0.92)", fontFamily: fontFamily.regular, fontSize: 16 }, balanceAmountRow: { flexDirection: "row", alignItems: "center", minHeight: 76, gap: 8 }, balanceAmount: { color: "#fff", fontFamily: fontFamily.extraBold, fontSize: 38, writingDirection: "ltr" }, currency: { color: "rgba(255,255,255,0.6)", fontFamily: fontFamily.regular, fontSize: 17 }, wallet: { marginStart: "auto", width: 82, height: 82, borderRadius: 41, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.18)", borderWidth: 1, borderColor: "rgba(255,255,255,0.44)" }, actionsRow: { flexDirection: "row", gap: 14, marginTop: 14 }, balanceButton: { flex: 1, minHeight: 58, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.18)", borderWidth: 1, borderColor: "rgba(255,255,255,0.34)", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 }, buttonText: { color: "#fff", fontFamily: fontFamily.bold, fontSize: 17 }, pills: { flexDirection: "row", gap: 8, marginTop: 18, marginBottom: 22 }, scoreCard: { minHeight: 210, flexDirection: "row", alignItems: "center", padding: 22 }, scoreCopy: { flex: 1 }, scoreTitleRow: { flexDirection: "row", alignItems: "center", gap: 6 }, scoreTitle: { fontFamily: fontFamily.bold, fontSize: 18 }, scoreValue: { fontFamily: fontFamily.extraBold, fontSize: 42, lineHeight: 52, marginTop: 8 }, scoreBand: { fontFamily: fontFamily.regular, fontSize: 13 }, divider: { height: 1, marginVertical: 14 }, scoreNote: { fontFamily: fontFamily.regular, fontSize: 12.5, lineHeight: 20 }, gauge: { width: 140, height: 132, alignItems: "center", justifyContent: "center", overflow: "hidden" }, gaugeTrack: { position: "absolute", width: 132, height: 132, borderRadius: 66, borderWidth: 18, borderBottomColor: "transparent", transform: [{ rotate: "-45deg" }] }, gaugeArc: { position: "absolute", width: 132, height: 132, borderRadius: 66, borderWidth: 11, borderBottomColor: "transparent", borderLeftColor: "#22d3ee", transform: [{ rotate: "-42deg" }] }, needle: { position: "absolute", width: 3, height: 55, transform: [{ rotate: "42deg" }, { translateY: -18 }] }, gaugeDot: { width: 17, height: 17, borderRadius: 9 }, shortcutSection: { marginTop: 22 }, shortcutTitle: { fontFamily: fontFamily.bold, fontSize: 18, marginBottom: 10 }, shortcutGrid: { flexDirection: "row", gap: 8 }, shortcut: { flex: 1, minWidth: 0, alignItems: "center", gap: 5 }, shortcutIcon: { width: 43, height: 43, borderRadius: 16, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.45)" }, shortcutText: { fontFamily: fontFamily.regular, fontSize: 11.5 }, section: { marginTop: 24 }, sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }, sectionTitle: { fontFamily: fontFamily.bold, fontSize: 20 }, sectionAction: { flexDirection: "row", alignItems: "center", gap: 2, minHeight: 44 }, metrics: { flexDirection: "row", gap: 12 }, metric: { width: 142, minHeight: 174, padding: 14 }, metricIcon: { width: 38, height: 38, borderRadius: 19, alignItems: "center", justifyContent: "center", marginBottom: 9 }, metricLabel: { fontFamily: fontFamily.regular, fontSize: 13 }, metricValue: { fontFamily: fontFamily.extraBold, fontSize: 25, lineHeight: 34 }, metricUnit: { fontFamily: fontFamily.regular, fontSize: 11.5 }, metricTrend: { fontFamily: fontFamily.regular, fontSize: 11, marginTop: 9 }, transactions: { padding: 16 }, transaction: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 66 }, transactionIcon: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" }, transactionCopy: { flex: 1 }, transactionTitle: { fontFamily: fontFamily.semiBold, fontSize: 15 }, transactionMeta: { fontFamily: fontFamily.regular, fontSize: 11.5, marginTop: 3 }, transactionAmount: { fontFamily: fontFamily.semiBold, fontSize: 18, writingDirection: "ltr" },
});
