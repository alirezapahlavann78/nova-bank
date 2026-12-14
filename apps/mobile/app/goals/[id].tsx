import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GlassButton, GlassInput, GlassSurface, GradientBackground, ProgressBar, ScreenState } from "../../components/ui";
import { fontFamily } from "../../components/AppTypography";
import { useAuth } from "../../hooks/useAuth";
import { useGoal } from "../../hooks/useGoals";
import { useTranslation } from "../../hooks/useTranslation";
import { useTheme } from "../../theme";
import { addGoalProgress } from "../../services/goals";
import { formatCurrency } from "../../utils/format";

export default function GoalDetailScreen() {
  const { t } = useTranslation();
  const { id: routeId, goalId } = useLocalSearchParams<{ id?: string; goalId?: string }>();
  const id = routeId ?? goalId ?? "";
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { accessToken } = useAuth();
  const { data: goal, isLoading, error, refetch } = useGoal(accessToken ?? "", id);
  const [progressAmount, setProgressAmount] = useState("");
  const [savingProgress, setSavingProgress] = useState(false);

  if (isLoading) return <GradientBackground ambient="objects"><ScreenState state="loading" title={t("common.loading")} /></GradientBackground>;
  if (error || !goal) return <GradientBackground ambient="objects"><ScreenState state="error" title={t("common.error")} action={t("common.retry")} onAction={() => void refetch()} /></GradientBackground>;

  const percentage = Math.max(0, Math.min(100, goal.percentageComplete));
  const targetDate = goal.targetDate ? new Date(goal.targetDate).toLocaleDateString("fa-IR") : "تعیین نشده";

  const handleProgress = async () => {
    const amount = Number(progressAmount.replace(/[,٬]/g, ""));
    if (!Number.isFinite(amount) || amount <= 0 || !accessToken) {
      Alert.alert("مبلغ نامعتبر", "یک مبلغ بیشتر از صفر وارد کنید.");
      return;
    }
    setSavingProgress(true);
    try {
      await addGoalProgress(accessToken, id, amount);
      setProgressAmount("");
      await refetch();
    } catch {
      Alert.alert("ثبت نشد", "ثبت پیشرفت هدف انجام نشد. دوباره تلاش کنید.");
    } finally {
      setSavingProgress(false);
    }
  };

  return (
    <GradientBackground ambient="objects">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingTop: Math.max(28, insets.top + 12), paddingBottom: insets.bottom + 132 }]}> 
        <View style={styles.header}>
          <Pressable accessibilityRole="button" accessibilityLabel="بازگشت" onPress={() => router.back()} style={styles.backButton}><Ionicons name="chevron-forward" size={25} color={theme.textPrimary} /></Pressable>
          <Text style={[styles.headerTitle, { color: theme.tint }]}>جزئیات هدف</Text>
          <View style={styles.headerSpacer} />
        </View>
        <GlassSurface radius="card" intensity={46} style={[styles.heroCard, { flexDirection: "column", alignItems: "center" }]}>
          <View style={styles.heroTopRow}>
            <View style={[styles.goalIcon, { backgroundColor: `${theme.tint}26` }]}><Ionicons name={goal.isCompleted ? "checkmark-circle" : "flag"} size={30} color={theme.tint} /></View>
            <View style={styles.heroCopy}><Text numberOfLines={2} style={[styles.goalName, { color: theme.textPrimary }]}>{goal.name}</Text><Text style={[styles.goalStatus, { color: goal.isCompleted ? theme.success : theme.textSecondary }]}>{goal.isCompleted ? "هدف تکمیل شده" : "در حال پیشرفت"}</Text></View>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="ویرایش هدف" onPress={() => router.push(`/goals/${id}/edit`)} style={[styles.editButton, { backgroundColor: theme.tint }]}><Ionicons name="create-outline" size={18} color="#fff" /><Text style={styles.editButtonText}>ویرایش هدف</Text></Pressable>
        </GlassSurface>
        <GlassSurface radius="card" intensity={50} style={styles.progressCard}>
          <View style={styles.progressHeading}><Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>پیشرفت هدف</Text><Text style={[styles.percent, { color: theme.tint }]}>{Math.round(percentage)}٪</Text></View>
          <ProgressBar progress={percentage} tone={goal.isCompleted ? "positive" : "default"} />
          <View style={styles.amountGrid}>
            <Metric label="مبلغ فعلی" value={formatCurrency(goal.currentAmount, goal.currency)} color={theme.textPrimary} />
            <Metric label="مبلغ هدف" value={formatCurrency(goal.targetAmount, goal.currency)} color={theme.textPrimary} />
            <Metric label="مانده" value={formatCurrency(goal.remaining, goal.currency)} color={theme.tint} />
          </View>
        </GlassSurface>
        <View style={styles.infoRow}>
          <GlassSurface radius="card" intensity={42} style={styles.infoCard}><Ionicons name="calendar-outline" size={22} color={theme.tint} /><Text style={[styles.infoLabel, { color: theme.textSecondary }]}>تاریخ هدف</Text><Text style={[styles.infoValue, { color: theme.textPrimary }]}>{targetDate}</Text></GlassSurface>
          <GlassSurface radius="card" intensity={42} style={styles.infoCard}><Ionicons name="cash-outline" size={22} color="#06b6d4" /><Text style={[styles.infoLabel, { color: theme.textSecondary }]}>واحد</Text><Text style={[styles.infoValue, { color: theme.textPrimary }]}>{goal.currency === "IRR" ? "ریال" : "تومان"}</Text></GlassSurface>
        </View>
        <GlassSurface radius="card" intensity={44} style={styles.addCard}>
          <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>ثبت پیشرفت جدید</Text>
          <Text style={[styles.cardHint, { color: theme.textSecondary }]}>مبلغی که به این هدف اختصاص داده‌اید وارد کنید.</Text>
          <GlassInput label="مبلغ واریز" placeholder="مثلاً ۵۰۰٬۰۰۰" value={progressAmount} onChangeText={setProgressAmount} keyboardType="numeric" />
          <GlassButton onPress={handleProgress} loading={savingProgress} disabled={savingProgress} style={styles.progressButton}>ثبت پیشرفت</GlassButton>
        </GlassSurface>
      </ScrollView>
    </GradientBackground>
  );
}

function Metric({ label, value, color }: { label: string; value: string; color: string }) {
  return <View style={styles.metric}><Text style={styles.metricLabel}>{label}</Text><Text style={[styles.metricValue, { color }]}>{value}</Text></View>;
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, gap: 14 }, header: { minHeight: 48, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }, backButton: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.42)", borderWidth: 1, borderColor: "rgba(255,255,255,0.65)" }, headerSpacer: { width: 44 }, headerTitle: { fontFamily: fontFamily.extraBold, fontSize: 20 }, heroCard: { padding: 18, flexDirection: "row", alignItems: "center", gap: 12 }, goalIcon: { width: 56, height: 56, borderRadius: 28, alignItems: "center", justifyContent: "center" }, heroCopy: { flex: 1 }, goalName: { fontFamily: fontFamily.extraBold, fontSize: 21 }, goalStatus: { fontFamily: fontFamily.regular, fontSize: 13, marginTop: 4 }, editButton: { width: 42, height: 42, borderRadius: 21, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.45)" }, progressCard: { padding: 20 }, progressHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }, sectionLabel: { fontFamily: fontFamily.bold, fontSize: 16 }, percent: { fontFamily: fontFamily.extraBold, fontSize: 25 }, amountGrid: { flexDirection: "row-reverse", justifyContent: "space-between", marginTop: 20, gap: 8 }, metric: { flex: 1, alignItems: "center" }, metricLabel: { color: "rgba(15,38,82,0.62)", fontFamily: fontFamily.regular, fontSize: 12 }, metricValue: { fontFamily: fontFamily.bold, fontSize: 15, marginTop: 5, writingDirection: "rtl" }, infoRow: { flexDirection: "row", gap: 12 }, infoCard: { flex: 1, padding: 15, minHeight: 108 }, infoLabel: { fontFamily: fontFamily.regular, fontSize: 12, marginTop: 10 }, infoValue: { fontFamily: fontFamily.bold, fontSize: 14, marginTop: 4 }, addCard: { padding: 18 }, cardTitle: { fontFamily: fontFamily.bold, fontSize: 18 }, cardHint: { fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 21, marginTop: 5, marginBottom: 4 }, progressButton: { marginTop: 8, minHeight: 52 },
  heroTopRow: { width: "100%", flexDirection: "row", alignItems: "center", gap: 12 }, editButtonText: { color: "#fff", fontFamily: fontFamily.bold, fontSize: 13 },
});
