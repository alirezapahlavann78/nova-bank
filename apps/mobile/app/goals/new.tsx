import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GlassButton, GlassForm, GlassInput, GlassSurface, GradientBackground } from "../../components/ui";
import { fontFamily } from "../../components/AppTypography";
import { useAuth } from "../../hooks/useAuth";
import { createGoal } from "../../services/goals";
import { useTheme } from "../../theme";

export default function NewGoalScreen() {
  const { accessToken } = useAuth();
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [months, setMonths] = useState(3);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    const amount = Number(targetAmount.replace(/[,٬]/g, ""));
    if (!name.trim()) return Alert.alert("نام هدف را وارد کنید", "برای هدف یک نام کوتاه و قابل تشخیص بنویسید.");
    if (!Number.isFinite(amount) || amount <= 0) return Alert.alert("مبلغ نامعتبر", "مبلغ هدف باید بیشتر از صفر باشد.");
    if (!accessToken) return Alert.alert("ورود لازم است", "برای ساخت هدف ابتدا وارد حساب شوید.");
    setLoading(true);
    try {
      await createGoal(accessToken, { name: name.trim(), description: description.trim() || undefined, targetAmount: amount, currency: "IRT", targetDate: new Date(Date.now() + months * 30 * 24 * 60 * 60 * 1000).toISOString() });
      Alert.alert("هدف ساخته شد", "هدف مالی شما با موفقیت ثبت شد.", [{ text: "مشاهده اهداف", onPress: () => router.replace("/goals") }]);
    } catch {
      Alert.alert("ساخت هدف انجام نشد", "اطلاعات را بررسی کنید و دوباره تلاش کنید.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <GradientBackground ambient="objects">
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, { paddingTop: Math.max(28, insets.top + 12), paddingBottom: insets.bottom + 132 }]}>
        <View style={styles.header}>
          <Pressable accessibilityRole="button" accessibilityLabel="بازگشت" onPress={() => router.back()} style={styles.backButton}><Ionicons name="chevron-forward" size={25} color={theme.textPrimary} /></Pressable>
          <Text style={[styles.headerTitle, { color: theme.tint }]}>ساخت هدف مالی</Text>
          <View style={styles.headerSpacer} />
        </View>
        <GlassSurface radius="card" intensity={46} style={[styles.hero, { width: "100%" }]}>
          <View style={[styles.heroIcon, { backgroundColor: `${theme.tint}26` }]}><Ionicons name="flag" size={30} color={theme.tint} /></View>
          <Text style={[styles.heroTitle, { color: theme.textPrimary }]}>برای آینده‌ات هدف بساز</Text>
          <Text style={[styles.heroSubtitle, { color: theme.textSecondary }]}>مقصد مالی، مبلغ و زمان رسیدن را مشخص کن تا مسیرت روشن‌تر باشد.</Text>
        </GlassSurface>
        <GlassForm style={styles.form}>
          <GlassInput label="نام هدف" placeholder="مثلاً خرید خودرو" value={name} onChangeText={setName} />
          <GlassInput label="مبلغ هدف" placeholder="مثلاً ۱۲۰٬۰۰۰٬۰۰۰" value={targetAmount} onChangeText={setTargetAmount} keyboardType="numeric" />
          <GlassInput label="توضیح کوتاه (اختیاری)" placeholder="برای چه چیزی پس‌انداز می‌کنی؟" value={description} onChangeText={setDescription} />
          <Text style={[styles.label, { color: theme.textPrimary }]}>زمان رسیدن به هدف</Text>
          <View style={styles.options}>
            {[3, 6, 12].map((value) => <Pressable key={value} accessibilityRole="button" onPress={() => setMonths(value)} style={[styles.option, months === value && { backgroundColor: theme.tint, borderColor: theme.tint }]}><Text style={[styles.optionText, { color: months === value ? "#fff" : theme.textPrimary }]}>{value} ماه</Text></Pressable>)}
          </View>
          <View style={styles.preview}><Text style={[styles.previewLabel, { color: theme.textSecondary }]}>بعد از ساخت</Text><Text style={[styles.previewText, { color: theme.textPrimary }]}>پیشرفت، مبلغ فعلی، مانده و تاریخ هدف در صفحه جزئیات نمایش داده می‌شود.</Text></View>
          <GlassButton onPress={handleSubmit} loading={loading} disabled={loading} size="lg" style={[styles.submitButton, { backgroundColor: theme.tint, borderColor: theme.tint }]}>{loading ? "در حال ثبت هدف..." : "ساخت هدف"}</GlassButton>
        </GlassForm>
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({ content: { paddingHorizontal: 20, gap: 14 }, header: { minHeight: 48, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }, backButton: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(255,255,255,0.42)", borderWidth: 1, borderColor: "rgba(255,255,255,0.65)" }, headerSpacer: { width: 44 }, headerTitle: { fontFamily: fontFamily.extraBold, fontSize: 20 }, hero: { alignItems: "center", padding: 22 }, heroIcon: { width: 64, height: 64, borderRadius: 32, alignItems: "center", justifyContent: "center", marginBottom: 10 }, heroTitle: { fontFamily: fontFamily.extraBold, fontSize: 22, textAlign: "center" }, heroSubtitle: { fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 22, textAlign: "center", marginTop: 7 }, form: { padding: 18, gap: 4 }, label: { fontFamily: fontFamily.bold, fontSize: 14, marginTop: 12, marginBottom: 8 }, options: { flexDirection: "row-reverse", gap: 8 }, option: { flex: 1, minHeight: 46, borderRadius: 15, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.68)", backgroundColor: "rgba(255,255,255,0.35)" }, optionText: { fontFamily: fontFamily.bold, fontSize: 14 }, preview: { marginTop: 14, padding: 13, borderRadius: 15, backgroundColor: "rgba(255,255,255,0.24)" }, previewLabel: { fontFamily: fontFamily.bold, fontSize: 12 }, previewText: { fontFamily: fontFamily.regular, fontSize: 12, lineHeight: 20, marginTop: 4 }, submitButton: { marginTop: 14, minHeight: 56, backgroundColor: "#4f46e5", borderColor: "#4f46e5" },
});
