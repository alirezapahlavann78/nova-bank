import type { ReactNode } from "react";
import { Platform, View } from "react-native";
import { useRouter } from "expo-router";
import {
  NovaPage,
  PageHeader,
  LoadingState,
  Skeleton,
  EmptyState,
  ErrorState,
} from "../../ui/nova";
import { styles } from "../money/MoneyModuleUI";
import { useMoneyLocale } from "../../../hooks/useCategoriesCashFlow";
import type { TransactionState } from "../../../utils/transactions";
export function MoneyInsightsPage({
  title,
  children,
  testID,
}: {
  title: string;
  children: ReactNode;
  testID: string;
}) {
  const router = useRouter();
  const { english } = useMoneyLocale();
  return (
    <NovaPage testID={testID} style={styles.page}>
      <View
        {...(Platform.OS === "web" ? { dir: english ? ("ltr" as const) : ("rtl" as const) } : {})}
        style={styles.stack}
      >
        <PageHeader
          title={title}
          onBack={() => (router.canGoBack() ? router.back() : router.replace("/money" as never))}
        />
        {children}
      </View>
    </NovaPage>
  );
}
export function InsightsState<T>({
  state,
  retry,
  children,
}: {
  state: TransactionState<T>;
  retry: () => void;
  children: (data: T) => ReactNode;
}) {
  const { label } = useMoneyLocale();
  if (state.status === "loading")
    return (
      <View style={styles.stack}>
        <LoadingState title={label("در حال دریافت داده‌ها", "Loading records")} />
        <Skeleton height={72} />
        <Skeleton height={72} />
      </View>
    );
  if (state.status === "error")
    return (
      <ErrorState
        title={label("دریافت داده‌ها ممکن نشد", "Unable to load records")}
        message={label(
          "اتصال یا دسترسی خود را بررسی کنید؛ نتیجه ناموفق به معنی نبود داده نیست.",
          "Check your connection or access. A failed request does not mean no records exist."
        )}
        action={label("تلاش دوباره", "Retry")}
        onAction={retry}
      />
    );
  if (state.status !== "ready")
    return (
      <EmptyState
        title={label("نشست معتبر در دسترس نیست", "Valid session unavailable")}
        message={label(
          "برای دریافت رکوردهای خود دوباره وارد شوید.",
          "Sign in again to load your own records."
        )}
      />
    );
  return <>{children(state.data)}</>;
}
