import "../global.css";
import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import { Slot, usePathname, useRouter, useSegments } from "expo-router";
import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { vars } from "nativewind";
import { GradientBackground, GlassSurface } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../theme";
import { AppTypography } from "../components/AppTypography";

function RootLayoutNav() {
  const segments = useSegments();
  const pathname = usePathname();
  const router = useRouter();
  const { isAuthenticated, isLoading, initialize } = useAuth();
  const theme = useTheme();
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    void initialize();
  }, [initialize]);

  useEffect(() => {
    if (isLoading) return;
    const inAuthGroup = segments[0] === "(auth)";
    if (!isAuthenticated && !inAuthGroup) return void router.replace("/(auth)/login");
    else if (isAuthenticated && inAuthGroup) return void router.replace("/home" as never);
    if (isAuthenticated && pathname === "/") return void router.replace("/home" as never);
    if (!isAuthenticated) return;

    const routes: Record<string, string> = {
      "/dashboard": "/home", "/lending": "/credit",
      "/lending/products": "/credit/products", "/lending/eligibility": "/credit/eligibility",
      "/lending/application/new": "/credit/application", "/lending/applications": "/credit/applications",
      "/lending/my-loans": "/credit/loans", "/payments": "/pay/history", "/payments/new": "/pay/send",
      "/investments": "/grow/portfolio", "/investments/accounts": "/grow/investments/accounts",
      "/investments/holdings": "/grow/investments/holdings", "/investments/transactions": "/grow/investments/transactions",
      "/investments/watchlists": "/grow/investments/watchlists", "/investments/analytics": "/grow/wealth-analytics",
      "/analytics": "/money/reports", "/budgets": "/grow/budgets", "/budgets/new": "/grow/budgets/new",
      "/goals": "/grow/goals", "/goals/new": "/grow/goals/new",
    };
    let target = routes[pathname];
    const loan = pathname.match(/^\/lending\/loan\/([^/]+)(\/pay)?$/);
    const asset = pathname.match(/^\/investments\/asset\/([^/]+)$/);
    const payment = pathname.match(/^\/payments\/([^/]+)$/);
    const budget = pathname.match(/^\/budgets\/([^/]+)(\/edit)?$/);
    const goal = pathname.match(/^\/goals\/([^/]+)(\/edit)?$/);
    if (loan) target = `/credit/loans/${loan[1]}${loan[2] ?? ""}`;
    if (asset) target = `/grow/assets/${asset[1]}`;
    if (payment) target = `/pay/history/${payment[1]}`;
    if (budget) target = `/grow/budgets/${budget[1]}${budget[2] ?? ""}`;
    if (goal) target = `/grow/goals/${goal[1]}${goal[2] ?? ""}`;
    if (target && target !== pathname) router.replace(target as never);
  }, [isAuthenticated, isLoading, pathname, segments, router]);

  if (isLoading) return <GradientBackground><View style={styles.loading}><GlassSurface radius="xxl" intensity={65} elevated style={styles.loadingCard}><ActivityIndicator size="large" color={theme.tint} /><Text style={styles.loadingText}>در حال آماده‌سازی...</Text></GlassSurface></View></GradientBackground>;
  return <AppTypography><Slot /></AppTypography>;
}

export default function RootLayout() {
  return <SafeAreaProvider><StatusBar style="auto" /><ThemeVariableProvider><RootLayoutNav /></ThemeVariableProvider></SafeAreaProvider>;
}

export function ThemeVariableProvider({ children }: { children: ReactNode }) {
  const theme = useTheme();
  const grayScale = theme.mode === "dark"
    ? { "--color-gray-50": "11 18 32", "--color-gray-100": "17 24 39", "--color-gray-200": "30 41 59", "--color-gray-300": "51 65 85", "--color-gray-400": "100 116 139", "--color-gray-500": "148 163 184", "--color-gray-600": "203 213 225", "--color-gray-700": "226 232 240", "--color-gray-800": "241 245 249", "--color-gray-900": "248 250 252" }
    : { "--color-gray-50": "248 250 252", "--color-gray-100": "241 245 249", "--color-gray-200": "226 232 240", "--color-gray-300": "203 213 225", "--color-gray-400": "148 163 139", "--color-gray-500": "100 116 139", "--color-gray-600": "71 85 105", "--color-gray-700": "51 65 85", "--color-gray-800": "30 41 59", "--color-gray-900": "15 23 42" };
  return <View style={[styles.root, vars(grayScale)]}>{children}</View>;
}

const styles = StyleSheet.create({ root: { flex: 1 }, loading: { flex: 1, alignItems: "center", justifyContent: "center" }, loadingCard: { padding: 30 }, loadingText: { marginTop: 16, color: "#475569", fontSize: 14.5, fontWeight: "600" } });
