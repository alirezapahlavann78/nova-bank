import type { ReactNode } from "react";
import { View, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import {
  Button,
  EmptyState,
  ErrorState,
  LoadingState,
  SectionHeader,
  Typography,
} from "../../ui/nova";
import { spacing, useTheme } from "../../../theme";
import { formatHomeDate, type ResourceState } from "../../../utils/homeFinance";

export function HomeFinanceSection<T>({
  id,
  title,
  route,
  resource,
  children,
}: {
  id: string;
  title: string;
  route: string;
  resource: { state: ResourceState<T>; retry: () => void };
  children: (data: T[]) => ReactNode;
}) {
  const router = useRouter();
  const theme = useTheme();
  const { state, retry } = resource;
  return (
    <View testID={`home-${id}`} style={styles.stack}>
      <SectionHeader title={title} />
      {state.status === "loading" ? (
        <LoadingState title="در حال دریافت داده‌ها" />
      ) : state.status === "error" ? (
        <ErrorState
          title="اطلاعات دریافت نشد"
          message="مقادیر قبلی نمایش داده نمی‌شوند؛ اتصال را بررسی کنید."
          action="تلاش دوباره"
          onAction={retry}
        />
      ) : state.status === "unavailable" ? (
        <EmptyState
          title="اطلاعات در دسترس نیست"
          message="دریافت داده به نشست و شناسه معتبر کاربر نیاز دارد."
        />
      ) : (
        <>
          <Typography variant="caption" color={theme.textSecondary} align="right">
            دریافت از سامانه نوا: {formatHomeDate(state.receivedAt, true)}؛ زمان همگام‌سازی بانک
            نیست.
          </Typography>
          {state.data.length ? (
            children(state.data)
          ) : (
            <EmptyState
              title="رکوردی بازگردانده نشد"
              message="این نتیجه فقط مربوط به داده‌های ثبت‌شده در نوا است."
            />
          )}
          <Button label={`به‌روزرسانی ${title}`} variant="tertiary" onPress={retry} />
        </>
      )}
      <Button
        variant="secondary"
        label={`مشاهده ${title}`}
        onPress={() => router.push(route as never)}
      />
    </View>
  );
}
export const homeFinanceStyles = StyleSheet.create({
  stack: { gap: spacing.lg },
  card: { gap: spacing.md, padding: spacing.xl },
});
const styles = homeFinanceStyles;
