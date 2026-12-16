import { useRouter } from 'expo-router';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { Button, SectionHeader } from '../../ui/nova';
import { spacing } from '../../../theme';
import { HOME_SHORTCUTS } from '../../../utils/home';

/** Contextual entry points, not another persistent tab bar. */
export function HomeShortcuts() {
  const router = useRouter();
  const { width, fontScale } = useWindowDimensions();
  const singleColumn = width < 360 || fontScale > 1.2;
  return (
    <View testID="home-shortcuts">
      <SectionHeader title="از کجا شروع می‌کنید؟" />
      <View style={styles.grid}>
        {HOME_SHORTCUTS.map(action => (
          <View key={action.route} style={[styles.item, singleColumn && styles.single]}>
            <Button
              variant="secondary"
              fullWidth
              label={action.label}
              icon={action.icon}
              iconPosition="end"
              accessibilityLabel={`رفتن به ${action.label}`}
              testID={`home-shortcut-${action.route.slice(1)}`}
              onPress={() => router.navigate(action.route)}
            />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg },
  item: { flexGrow: 1, flexBasis: '45%', minWidth: 0 },
  single: { flexBasis: '100%' },
});
