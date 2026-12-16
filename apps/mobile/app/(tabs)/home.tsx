import { Platform, StyleSheet, View } from 'react-native';
import { NovaPage } from '../../components/ui/nova';
import { HomeWelcome } from '../../components/features/home/HomeWelcome';
import { HomeShortcuts } from '../../components/features/home/HomeShortcuts';
import { HomeProfileStatus } from '../../components/features/home/HomeProfileStatus';
import { useHomeDashboard } from '../../hooks/useHomeDashboard';
import { HomeFinancialOverview } from '../../components/features/home/HomeFinancialOverview';
import { HomeAccountsSection } from '../../components/features/home/HomeAccountsSection';
import { HomeRecentTransactions } from '../../components/features/home/HomeRecentTransactions';
import { HomeGoalsSection } from '../../components/features/home/HomeGoalsSection';
import { HomeCreditPreview } from '../../components/features/home/HomeCreditPreview';
import { HomeUnavailableSections } from '../../components/features/home/HomeUnavailableSections';
import { useHomeProfile } from '../../hooks/useHomeProfile';
import { useAuthStore } from '../../stores/authStore';
import { layout, spacing } from '../../theme';

export default function HomeScreen() {
  const { state, retry } = useHomeProfile();
  const sessionUser = useAuthStore(store => store.user);
  const user = state.status === 'ready' || state.status === 'empty' ? state.user : sessionUser;
  const dashboard = useHomeDashboard(user?.id || null);
  return (
    <NovaPage edges={[]} testID="home-foundation" style={styles.page}>
      <View {...(Platform.OS === 'web' ? { dir: 'rtl' as const } : {})} style={styles.sections}>
        <HomeWelcome user={user} />
        <HomeShortcuts />
        <HomeProfileStatus state={state} onRetry={retry} />
        <HomeFinancialOverview accounts={dashboard.accounts} />
        <HomeAccountsSection resource={dashboard.accounts} />
        <HomeRecentTransactions resource={dashboard.transactions} />
        <HomeGoalsSection resource={dashboard.goals} />
        <HomeCreditPreview resource={dashboard.loans} />
        <HomeUnavailableSections />
      </View>
    </NovaPage>
  );
}

const styles = StyleSheet.create({
  page: { paddingTop: spacing.xl, paddingBottom: layout.bottomContentPadding + 96 },
  sections: { gap: layout.sectionRhythm },
});
