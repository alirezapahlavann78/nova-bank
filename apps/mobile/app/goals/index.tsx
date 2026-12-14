import { View, Text, ScrollView, Pressable, StyleSheet } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback } from "react";
import { Ionicons } from "@expo/vector-icons";
import {
  GlassSurface,
  GradientBackground,
  ScreenState,
  ProgressBar,
} from "../../components/ui";
import { useAuth } from "../../hooks/useAuth";
import { useGoals } from "../../hooks/useGoals";
import { useTheme } from "../../theme";
import { fontFamily } from "../../components/AppTypography";
import { formatCurrency } from "../../utils/format";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function GoalsScreen() {
  const { accessToken } = useAuth();
  const { data: goals, isLoading, error, refetch } = useGoals(accessToken || "");
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  useFocusEffect(
    useCallback(() => {
      void refetch();
    }, [refetch]),
  );

  if (isLoading) {
    return (
      <GradientBackground ambient="objects"><ScreenState state="loading" title="در حال بارگذاری" /></GradientBackground>
    );
  }

  if (error) {
    return (
      <GradientBackground ambient="objects"><ScreenState state="error" title="خطا در دریافت اطلاعات" action="تلاش دوباره" onAction={() => { void refetch(); }} /></GradientBackground>
    );
  }

  return (
    <GradientBackground ambient="objects">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingTop: Math.max(28, insets.top + 12), paddingBottom: insets.bottom + 132 }]}>
        <View style={styles.topBar}><Pressable accessibilityRole="button" accessibilityLabel="بازگشت" onPress={() => router.back()} style={styles.backButton}><Ionicons name="chevron-forward" size={24} color={theme.textPrimary} /></Pressable><Text style={[styles.topBarTitle, { color: theme.textPrimary }]}>اهداف مالی</Text><View style={styles.topBarSpacer} /></View>
        <View style={styles.hero}><View style={styles.heroIcon}><Ionicons name="locate" size={28} color="#fff" /></View><Text style={styles.heroTitle}>اهداف مالی</Text><Text style={[styles.heroSubtitle , { color: theme.tint }]}>برای آینده‌ات هدف بساز و قدم‌به‌قدم پیشرفت کن.</Text></View>
        <Pressable onPress={() => router.push("/goals/new")} style={[styles.primaryAction, { backgroundColor: theme.tint }]}><Ionicons name="add" size={22} color="#fff" /><Text style={styles.primaryActionText}>ساخت هدف جدید</Text></Pressable>
        <View style={styles.sectionHeader}><Text style={[styles.sectionTitle, { color: theme.textPrimary }]}>اهداف فعال</Text><Text style={[styles.count, { color: theme.textMuted }]}>{goals.length} هدف</Text></View>
        {goals.length === 0 ? <GlassSurface radius="card" style={styles.empty}><Ionicons name="flag-outline" size={30} color={theme.iconMuted} /><Text style={{ color: theme.textSecondary, fontFamily: fontFamily.regular }}>هنوز هدفی ثبت نشده است</Text></GlassSurface> : goals.map((item) => <Pressable key={item.id} onPress={() => router.push(`/grow/goals/${item.id}` as never)}><GlassSurface radius="card" intensity={42} style={styles.card}><View style={styles.cardHeader}><View style={[styles.roundIcon, { backgroundColor: `${theme.tint}22` }]}><Ionicons name="flag" size={21} color={theme.tint} /></View><View style={styles.cardTitle}><Text style={[styles.title, { color: theme.textPrimary }]}>{item.name}</Text><Text style={[styles.subtitle, { color: theme.textSecondary }]}>{item.targetDate ? `تا ${new Date(item.targetDate).toLocaleDateString("fa-IR")}` : "هدف مالی"}</Text></View><Ionicons name="chevron-back" size={20} color={theme.textMuted} /></View><View style={styles.amountRow}><Text style={[styles.amount, { color: theme.textPrimary }]}>{formatCurrency(item.currentAmount, item.currency)}</Text><Text style={[styles.target, { color: theme.textSecondary }]}>از {formatCurrency(item.targetAmount, item.currency)}</Text></View><ProgressBar progress={item.percentageComplete} tone={item.isCompleted ? "positive" : "default"} /><View style={styles.meta}><Text style={{ color: theme.textMuted, fontFamily: fontFamily.regular }}>{Math.round(item.percentageComplete)}٪ تکمیل</Text><Text style={{ color: theme.textSecondary, fontFamily: fontFamily.regular }}>مانده {formatCurrency(item.remaining, item.currency)}</Text></View></GlassSurface></Pressable>)}
      </ScrollView>
      <Pressable onPress={() => router.push("/goals/new")} style={[styles.fab, { backgroundColor: theme.tint }]}><Ionicons name="add" size={30} color="#fff" /></Pressable>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 150, gap: 12 },
   primaryAction: { minHeight: 54, borderRadius: 18, backgroundColor: "#4f46e5", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 6 }
   , primaryActionText: { color: "#fff", fontFamily: fontFamily.bold, fontSize: 15 }, 
   topBar: { minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 6 },
    topBarTitle: { fontFamily: fontFamily.bold, fontSize: 18 },
     topBarSpacer: { width: 44 }, 
    backButton: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
     hero: { alignItems: "center", marginBottom: 8 }, 
     heroIcon: { width: 64, height: 64, borderRadius: 32, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(79,70,229,0.78)", marginBottom: 10 }, 
     heroTitle: {  fontFamily: fontFamily.extraBold, fontSize: 24, textAlign: "center" }, 
     heroSubtitle: { color: "rgba(255,255,255,0.75)", fontFamily: fontFamily.regular, fontSize: 14, marginTop: 5 }, 
     actionRow: { flexDirection: "row", gap: 12, marginVertical: 10 }, 
     action: { flex: 1, minHeight: 52, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.48)", borderWidth: 1, borderColor: "rgba(255,255,255,0.65)", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7 }, 
     actionText: { fontFamily: fontFamily.semiBold, fontSize: 14 }, 
     summaryCard: { padding: 20 }, summaryTop: { flexDirection: "row", justifyContent: "space-between", marginBottom: 14 }, 
     summaryRight: { alignItems: "flex-end" }, summaryLabel: { fontFamily: fontFamily.regular, fontSize: 13 }, 
     summaryAmount: { fontFamily: fontFamily.extraBold, fontSize: 29, marginTop: 4, writingDirection: "ltr" }, 
     summaryRemaining: { fontFamily: fontFamily.bold, fontSize: 21, marginTop: 10, writingDirection: "ltr" },
      summaryUnit: { fontFamily: fontFamily.regular, fontSize: 12, marginTop: 2 }, summaryBottom: { flexDirection: "row", justifyContent: "space-between", marginTop: 9 },
       featuredGoal: { padding: 18 }, featuredTitle: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 12 }, featuredBody: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }, goalRing: { width: 88, height: 88, borderRadius: 44, borderWidth: 9, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(79,70,229,0.12)" }, ringText: { fontFamily: fontFamily.extraBold, fontSize: 18 }, sectionHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 12, marginBottom: 2 }, sectionTitle: { fontFamily: fontFamily.bold, fontSize: 20 }, count: { fontFamily: fontFamily.regular, fontSize: 13 }, card: { padding: 17 }, cardHeader: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 14 }, roundIcon: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" }, cardTitle: { flex: 1 }, title: { fontFamily: fontFamily.bold, fontSize: 17 }, subtitle: { fontFamily: fontFamily.regular, fontSize: 12, marginTop: 3 }, amountRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }, amount: { fontFamily: fontFamily.extraBold, fontSize: 24, writingDirection: "ltr" }, target: { fontFamily: fontFamily.regular, fontSize: 12, writingDirection: "rtl" }, meta: { flexDirection: "row", justifyContent: "space-between", marginTop: 9 }, empty: { minHeight: 100, alignItems: "center", justifyContent: "center", gap: 10 }, fab: { position: "absolute", right: 24, bottom: 28, width: 58, height: 58, borderRadius: 29, alignItems: "center", justifyContent: "center", elevation: 8 },
});
