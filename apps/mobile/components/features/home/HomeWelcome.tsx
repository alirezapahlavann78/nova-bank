import { StyleSheet, View } from 'react-native';
import { GlassSurface, Typography } from '../../ui/nova';
import { spacing, useTheme } from '../../../theme';
import { homeDisplayName } from '../../../utils/home';
import type { User } from '../../../stores/authStore';

export function HomeWelcome({ user }: { user: User | null }) {
  const theme = useTheme();
  const name = homeDisplayName(user);
  return (
    <GlassSurface intensity={25} testID="home-welcome">
      <View style={styles.copy}>
        <Typography variant="bodySmall" color={theme.textSecondary} align="right">به نوا خوش آمدید</Typography>
        <Typography variant="pageTitle" accessibilityRole="header" align="right">
          {name ? `سلام، ${name}` : 'سلام، خوش آمدید'}
        </Typography>
        <Typography variant="body" color={theme.textSecondary} align="right">
          از خانه، مسیر کارهای مالی خود را انتخاب کنید.
        </Typography>
      </View>
    </GlassSurface>
  );
}

const styles = StyleSheet.create({ copy: { gap: spacing.md, padding: spacing.xl } });
