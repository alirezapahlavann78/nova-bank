import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  GlassForm,
  GlassButton,
  GlassInput,
  GradientBackground,
} from "../../components/ui";
import { useAuth } from "../../hooks/useAuth";
import { createBudget } from "../../services/budgets";
import { useTheme } from "../../theme";
import { useTranslation } from "../../hooks/useTranslation";
import { fontFamily } from "../../components/AppTypography";

const PERIODS = [
  { value: "WEEKLY", label: "هفتگی", days: 7 },
  { value: "MONTHLY", label: "ماهانه", days: 30 },
  { value: "YEARLY", label: "سالانه", days: 365 },
];

export default function NewBudgetScreen() {
  const { t } = useTranslation();
  const { accessToken } = useAuth();
  const router = useRouter();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [period, setPeriod] = useState("MONTHLY");
  const [loading, setLoading] = useState(false);

  const selectedPeriod = PERIODS.find((item) => item.value === period) ?? PERIODS[1];

  const handleSubmit = async () => {
    if (!accessToken) return;
    const numericAmount = Number(amount.replace(/[,٬]/g, ""));
    if (!name.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      Alert.alert(t("common.error"), "نام و مبلغ بودجه را وارد کنید");
      return;
    }

    setLoading(true);
    try {
      await createBudget(accessToken, {
        name: name.trim(),
        amount: numericAmount,
        currency: "IRT",
        period,
        startDate: new Date().toISOString(),
        endDate: new Date(Date.now() + selectedPeriod.days * 24 * 60 * 60 * 1000).toISOString(),
      });
      router.back();
    } catch (error) {
      console.error(error);
      Alert.alert(t("common.error"), "ثبت بودجه انجام نشد");
    } finally {
      setLoading(false);
    }
  };

  return (
    <GradientBackground>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={[styles.content, { paddingTop: Math.max(28, insets.top + 12), paddingBottom: insets.bottom + 132 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topHeader}><Pressable onPress={() => router.back()} style={styles.back}><Text style={{ color: theme.textPrimary, fontSize: 24 }}>‹</Text></Pressable><Text style={[styles.topTitle, { color: theme.textPrimary }]}>ساخت بودجه مالی</Text><View style={styles.back} /></View>
        <View style={styles.hero}><View style={styles.heroIcon}><Ionicons name="wallet" size={27} color="#fff" /></View><Text style={styles.heroTitle}>بودجه‌ات را مدیریت کن</Text><Text style={[styles.heroSubtitle, { color: theme.textSecondary }]}>برای هر دوره یک سقف مشخص کن و با خیال راحت خرج کن.</Text></View>

        <GlassForm
          footer={
              <GlassButton onPress={handleSubmit} disabled={loading} variant="primary" style={[styles.submitButton, { backgroundColor: theme.tint, borderColor: theme.tint }]}>
              {loading ? "در حال ذخیره..." : t("common.save")}
            </GlassButton>
          }
        >
          <GlassInput
            label={t("budget.name")}
            placeholder="مثلاً خرید ماهانه"
            value={name}
            onChangeText={setName}
          />
          <GlassInput
            label={t("budget.amount")}
            placeholder="0"
            value={amount}
            onChangeText={(value: string) => setAmount(value.replace(/[^0-9]/g, ""))}
            keyboardType="numeric"
          />

          <View style={styles.periodSection}>
            <Text style={[styles.periodLabel, { color: theme.textSecondary }]}>
              {t("budget.period")}
            </Text>
            <View style={styles.periodOptions}>
              {PERIODS.map((item) => {
                const selected = item.value === period;
                return (
                  <Pressable
                    key={item.value}
                    onPress={() => setPeriod(item.value)}
                    style={[
                      styles.periodButton,
                      {
                        borderColor: selected ? theme.tint : theme.glassBorder,
                        backgroundColor: selected ? `${theme.tint}22` : theme.inputFill,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.periodText,
                        { color: selected ? theme.tint : theme.textSecondary },
                      ]}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </GlassForm>
      </ScrollView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 120 },
  topHeader: { minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 },
  topTitle: { fontFamily: fontFamily.extraBold, fontSize: 21 },
  back: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  hero: { alignItems: "center", borderRadius: 24, padding: 20, marginBottom: 16, backgroundColor: "rgba(79,70,229,0.42)", borderWidth: 1, borderColor: "rgba(255,255,255,0.55)" },
  heroIcon: { width: 58, height: 58, borderRadius: 29, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(37,99,235,0.64)", marginBottom: 9 },
  heroTitle: { color: "#fff", fontFamily: fontFamily.bold, fontSize: 20 },
  heroSubtitle: { fontFamily: fontFamily.regular, fontSize: 13, textAlign: "center", lineHeight: 21, marginTop: 5 },
  periodSection: { gap: 8 },
  periodLabel: { fontSize: 13, fontWeight: "600", marginStart: 4 },
  periodOptions: { flexDirection: "row", gap: 8 },
  periodButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
    borderRadius: 16,
    borderWidth: 1,
  },
  periodText: { fontSize: 13.5, fontWeight: "700" },
  submitButton: { minHeight: 56 },
});
