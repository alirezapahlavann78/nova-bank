import { Platform, StyleSheet, View } from 'react-native';
import { EmptyState, NovaPage, SectionHeader } from '../../components/ui/nova';
import { HomeWelcome } from '../../components/features/home/HomeWelcome';
import { HomeShortcuts } from '../../components/features/home/HomeShortcuts';
import { HomeProfileStatus } from '../../components/features/home/HomeProfileStatus';
import { useHomeProfile } from '../../hooks/useHomeProfile';
import { useAuthStore } from '../../stores/authStore';
import { layout, spacing } from '../../theme';

export default function HomeScreen() {
  const { state, retry } = useHomeProfile();
  const sessionUser = useAuthStore(store => store.user);
  const user = state.status === 'ready' || state.status === 'empty' ? state.user : sessionUser;
  return (
    <NovaPage edges={[]} testID="home-foundation" style={styles.page}>
      <View {...(Platform.OS === 'web' ? { dir: 'rtl' as const } : {})} style={styles.sections}>
        <HomeWelcome user={user} />
        <HomeShortcuts />
        <HomeProfileStatus state={state} onRetry={retry} />
        <View testID="home-financial-unavailable">
          <SectionHeader title="خلاصه مالی" />
          <EmptyState
            title="خلاصه مالی هنوز در دسترس نیست"
            message="نمای تجمیعی اطلاعات مالی در این نسخه فعال نیست. این وضعیت به معنی صفر بودن موجودی یا نبود تراکنش نیست."
          />
        </View>
      </View>
    </NovaPage>
  );
}

const styles = StyleSheet.create({
  page: { paddingTop: spacing.xl, paddingBottom: layout.bottomContentPadding + 96 },
  sections: { gap: layout.sectionRhythm },
});
