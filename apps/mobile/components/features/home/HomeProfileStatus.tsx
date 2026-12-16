import { StyleSheet, View } from 'react-native';
import { Button, EmptyState, ErrorState, LoadingState, Skeleton } from '../../ui/nova';
import { spacing } from '../../../theme';
import type { HomeProfileState } from '../../../utils/home';

export function HomeProfileStatus({ state, onRetry }: { state: HomeProfileState; onRetry: () => void }) {
  if (state.status === 'loading') return (
    <View testID="home-loading" accessibilityState={{ busy: true }} style={styles.stack}>
      <LoadingState title="در حال دریافت اطلاعات حساب کاربری" />
      <Skeleton height={24} width="65%" />
      <Skeleton height={16} />
    </View>
  );
  if (state.status === 'error') return (
    <ErrorState testID="home-error" title="اطلاعات حساب کاربری دریافت نشد" message="اتصال را بررسی کنید و دوباره تلاش کنید. میانبرها همچنان در دسترس‌اند." action="تلاش دوباره" onAction={onRetry} />
  );
  if (state.status === 'empty') return (
    <EmptyState testID="home-profile-empty" title="نامی در پروفایل ثبت نشده است" message="برای شخصی‌سازی خانه می‌توانید نام خود را در پروفایل وارد کنید." />
  );
  if (state.status === 'unavailable') return (
    <EmptyState testID="home-unavailable" title="اطلاعات کاربری در دسترس نیست" message="برای دریافت اطلاعات، ورود به حساب لازم است." />
  );
  return <Button variant="tertiary" label="به‌روزرسانی اطلاعات کاربری" onPress={onRetry} />;
}

const styles = StyleSheet.create({ stack: { gap: spacing.lg } });
