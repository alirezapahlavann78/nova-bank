import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GlassButton, GlassForm, GlassInput, GlassSurface, GradientBackground, ScreenState } from "../../../components/ui";
import { fontFamily } from "../../../components/AppTypography";
import { useAuth } from "../../../hooks/useAuth";
import { useBudget } from "../../../hooks/useBudgets";
import { updateBudget } from "../../../services/budgets";
import { useTheme } from "../../../theme";

const PERIODS = [{ value: "WEEKLY", label: "هفتگی" }, { value: "MONTHLY", label: "ماهانه" }, { value: "YEARLY", label: "سالانه" }];

export default function EditBudgetScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { accessToken } = useAuth();
  const { data: budget, isLoading, error } = useBudget(accessToken ?? "", id ?? "");
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [period, setPeriod] = useState("MONTHLY");
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (budget) { setName(budget.name); setAmount(String(budget.amount)); setPeriod(budget.period); } }, [budget]);
  if (isLoading) return <GradientBackground ambient="objects"><ScreenState state="loading" title="در حال دریافت بودجه..." /></GradientBackground>;
  if (error || !budget) return <GradientBackground ambient="objects"><ScreenState state="error" title="بودجه دریافت نشد" action="بازگشت" onAction={() => router.back()} /></GradientBackground>;

  const submit = async () => {
    const numeric = Number(amount.replace(/[,٬]/g, ""));
    if (!name.trim()) return Alert.alert("نام بودجه را وارد کنید");
    if (!Number.isFinite(numeric) || numeric <= 0) return Alert.alert("مبلغ نامعتبر", "مبلغ بودجه باید بیشتر از صفر باشد.");
    if (!accessToken || !id) return;
    setLoading(true);
    try { await updateBudget(accessToken, id, { name: name.trim(), amount: numeric, period }); Alert.alert("ذخیره شد", "تغییرات بودجه ذخیره شد.", [{ text: "مشاهده بودجه", onPress: () => router.back() }]); } catch { Alert.alert("ذخیره نشد", "ویرایش بودجه انجام نشد. دوباره تلاش کنید."); } finally { setLoading(false); }
  };

  return <GradientBackground ambient="objects"><ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingTop: Math.max(28, insets.top + 12), paddingBottom: insets.bottom + 132 }]}>
    <View style={styles.header}><Pressable accessibilityRole="button" accessibilityLabel="بازگشت" onPress={() => router.back()} style={styles.back}><Ionicons name="chevron-forward" size={25} color={theme.textPrimary} /></Pressable><Text style={[styles.headerTitle, { color: theme.tint }]}>ویرایش بودجه</Text><View style={styles.spacer} /></View>
    <GlassSurface radius="card" intensity={46} style={styles.hero}><View style={[styles.icon, { backgroundColor: `${theme.tint}26` }]}><Ionicons name="create-outline" size={30} color={theme.tint} /></View><Text style={[styles.heroTitle, { color: theme.textPrimary }]}>بودجه‌ات را به‌روز کن</Text><Text style={[styles.heroText, { color: theme.textSecondary }]}>سقف هزینه و دوره‌ی بودجه را هر زمان که لازم بود تغییر بده.</Text></GlassSurface>
    <GlassForm style={styles.form}><GlassInput label="نام بودجه" placeholder="مثلاً هزینه‌های ماهانه" value={name} onChangeText={setName} /><GlassInput label="سقف بودجه" placeholder="مثلاً ۳۰٬۰۰۰٬۰۰۰" value={amount} onChangeText={setAmount} keyboardType="numeric" /><Text style={[styles.label, { color: theme.textPrimary }]}>دوره‌ی بودجه</Text><View style={styles.options}>{PERIODS.map((item) => <Pressable key={item.value} onPress={() => setPeriod(item.value)} style={[styles.option, period === item.value && { backgroundColor: theme.tint, borderColor: theme.tint }]}><Text style={[styles.optionText, { color: period === item.value ? "#fff" : theme.textPrimary }]}>{item.label}</Text></Pressable>)}</View><GlassButton onPress={submit} loading={loading} disabled={loading} size="lg" style={styles.submit}>{loading ? "در حال ذخیره..." : "ذخیره تغییرات"}</GlassButton></GlassForm>
  </ScrollView></GradientBackground>;
}

const styles = StyleSheet.create({ content: { paddingHorizontal: 20, gap: 14 }, header: { minHeight: 48, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }, back: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.42)", borderWidth: 1, borderColor: "rgba(255,255,255,0.65)" }, spacer: { width: 44 }, headerTitle: { fontFamily: fontFamily.extraBold, fontSize: 21 }, hero: { alignItems: "center", padding: 22 }, icon: { width: 64, height: 64, borderRadius: 32, alignItems: "center", justifyContent: "center", marginBottom: 10 }, heroTitle: { fontFamily: fontFamily.extraBold, fontSize: 22 }, heroText: { fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 22, textAlign: "center", marginTop: 6 }, form: { padding: 18, gap: 4 }, label: { fontFamily: fontFamily.bold, fontSize: 14, marginTop: 12, marginBottom: 8 }, options: { flexDirection: "row-reverse", gap: 8 }, option: { flex: 1, minHeight: 48, borderRadius: 16, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.68)", backgroundColor: "rgba(255,255,255,0.35)" }, optionText: { fontFamily: fontFamily.bold, fontSize: 14 }, submit: { minHeight: 56, marginTop: 16 } });
