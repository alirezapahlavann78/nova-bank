import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GlassButton, GlassForm, GlassInput, GlassSurface, GradientBackground, ScreenState } from "../../../components/ui";
import { fontFamily } from "../../../components/AppTypography";
import { useAuth } from "../../../hooks/useAuth";
import { useGoal } from "../../../hooks/useGoals";
import { updateGoal } from "../../../services/goals";
import { useTheme } from "../../../theme";

export default function EditGoalScreen() {
  const { id: routeId, goalId } = useLocalSearchParams<{ id?: string; goalId?: string }>();
  const id = routeId ?? goalId ?? "";
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { accessToken } = useAuth();
  const { data: goal, isLoading, error } = useGoal(accessToken ?? "", id);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [months, setMonths] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!goal) return;
    setName(goal.name);
    setDescription(goal.description ?? "");
    setTargetAmount(String(goal.targetAmount));
  }, [goal]);

  if (isLoading) return <GradientBackground ambient="objects"><ScreenState state="loading" title="در حال دریافت هدف..." /></GradientBackground>;
  if (error || !goal) return <GradientBackground ambient="objects"><ScreenState state="error" title="هدف دریافت نشد" action="بازگشت" onAction={() => router.back()} /></GradientBackground>;

  const handleSubmit = async () => {
    const amount = Number(targetAmount.replace(/[,٬]/g, ""));
    if (!name.trim()) return Alert.alert("نام هدف را وارد کنید");
    if (!Number.isFinite(amount) || amount <= 0) return Alert.alert("مبلغ نامعتبر", "مبلغ هدف باید بیشتر از صفر باشد.");
    if (!accessToken) return Alert.alert("ورود لازم است", "برای ویرایش هدف وارد حساب شوید.");
    setLoading(true);
    try {
      const targetDate = months ? new Date(Date.now() + months * 30 * 24 * 60 * 60 * 1000).toISOString() : goal.targetDate;
      await updateGoal(accessToken, id, { name: name.trim(), description: description.trim() || undefined, targetAmount: amount, targetDate });
      Alert.alert("ذخیره شد", "تغییرات هدف با موفقیت ذخیره شد.", [{ text: "مشاهده هدف", onPress: () => router.back() }]);
    } catch {
      Alert.alert("ذخیره نشد", "ویرایش هدف انجام نشد. اطلاعات را بررسی و دوباره تلاش کنید.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <GradientBackground ambient="objects">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingTop: Math.max(28, insets.top + 12), paddingBottom: insets.bottom + 132 }]}>
        <View style={styles.header}>
          <Pressable accessibilityRole="button" accessibilityLabel="بازگشت" onPress={() => router.back()} style={styles.backButton}><Ionicons name="chevron-forward" size={25} color={theme.textPrimary} /></Pressable>
          <Text style={[styles.headerTitle, { color: theme.tint }]}>ویرایش هدف</Text>
          <View style={styles.headerSpacer} />
        </View>
        <GlassSurface radius="card" intensity={46} style={[styles.hero, { width: "100%" }]}>
          <View style={[styles.heroIcon, { backgroundColor: `${theme.tint}26` }]}><Ionicons name="create-outline" size={29} color={theme.tint} /></View>
          <Text style={[styles.heroTitle, { color: theme.textPrimary }]}>هدف مالی‌ات را به‌روز کن</Text>
          <Text style={[styles.heroSubtitle, { color: theme.textSecondary }]}>مقدار، توضیحات یا زمان رسیدن به هدف را تغییر بده.</Text>
        </GlassSurface>
        <GlassForm style={styles.form}>
          <GlassInput label="نام هدف" placeholder="مثلاً خرید خودرو" value={name} onChangeText={setName} />
          <GlassInput label="مبلغ هدف" placeholder="مثلاً ۱۲۰٬۰۰۰٬۰۰۰" value={targetAmount} onChangeText={setTargetAmount} keyboardType="numeric" />
          <GlassInput label="توضیح کوتاه (اختیاری)" placeholder="توضیح هدف" value={description} onChangeText={setDescription} />
          <Text style={[styles.label, { color: theme.textPrimary }]}>تغییر زمان هدف (اختیاری)</Text>
          <View style={styles.options}>{[3, 6, 12].map((value) => <Pressable key={value} accessibilityRole="button" onPress={() => setMonths(months === value ? null : value)} style={[styles.option, months === value && { backgroundColor: theme.tint, borderColor: theme.tint }]}><Text style={[styles.optionText, { color: months === value ? "#fff" : theme.textPrimary }]}>{value} ماه</Text></Pressable>)}</View>
          <View style={styles.current}><Ionicons name="information-circle-outline" size={20} color={theme.tint} /><Text style={[styles.currentText, { color: theme.textSecondary }]}>تاریخ فعلی هدف: {new Date(goal.targetDate).toLocaleDateString("fa-IR")}</Text></View>
          <GlassButton onPress={handleSubmit} loading={loading} disabled={loading} size="lg" style={[styles.submitButton, { backgroundColor: theme.tint, borderColor: theme.tint }]}>{loading ? "در حال ذخیره..." : "ذخیره تغییرات"}</GlassButton>
        </GlassForm>
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({ content: { paddingHorizontal: 20, gap: 14 }, header: { minHeight: 48, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }, backButton: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.42)", borderWidth: 1, borderColor: "rgba(255,255,255,0.65)" }, headerSpacer: { width: 44 }, headerTitle: { fontFamily: fontFamily.extraBold, fontSize: 20 }, hero: { alignItems: "center", padding: 22 }, heroIcon: { width: 64, height: 64, borderRadius: 32, alignItems: "center", justifyContent: "center", marginBottom: 10 }, heroTitle: { fontFamily: fontFamily.extraBold, fontSize: 22, textAlign: "center" }, heroSubtitle: { fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 22, textAlign: "center", marginTop: 7 }, form: { padding: 18, gap: 4 }, label: { fontFamily: fontFamily.bold, fontSize: 14, marginTop: 12, marginBottom: 8 }, options: { flexDirection: "row-reverse", gap: 8 }, option: { flex: 1, minHeight: 46, borderRadius: 15, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.68)", backgroundColor: "rgba(255,255,255,0.35)" }, optionText: { fontFamily: fontFamily.bold, fontSize: 14 }, current: { flexDirection: "row-reverse", alignItems: "center", gap: 7, marginTop: 14, padding: 12, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.25)" }, currentText: { flex: 1, fontFamily: fontFamily.regular, fontSize: 12, textAlign: "right" }, submitButton: { marginTop: 14, minHeight: 56 },
});
