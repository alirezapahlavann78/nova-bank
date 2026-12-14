import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";
import {
  Button,
  CardSurface,
  NovaIcon,
  NovaPage,
  PageHeader,
  Typography,
} from "../ui";
import type { NovaIconName } from "../ui/nova/Icon";

export type DomainAction = { label: string; route: string; icon: NovaIconName };

export function DomainShell({
  title,
  subtitle,
  icon,
  actions,
  testID,
  inTab = false,
  onBack,
}: {
  title: string;
  subtitle: string;
  icon: NovaIconName;
  actions: DomainAction[];
  testID?: string;
  inTab?: boolean;
  onBack?: () => void;
}) {
  const router = useRouter();
  return (
    <NovaPage
      testID={testID}
      edges={inTab ? [] : undefined}
      style={inTab ? { paddingBottom: 140 } : undefined}
    >
      <PageHeader title={title} onBack={onBack} />
      <CardSurface style={styles.intro}>
        <NovaIcon name={icon} size="lg" />
        <View style={styles.copy}>
          <Typography variant="cardTitle">{title}</Typography>
          <Typography variant="bodySmall" color="#64748B">{subtitle}</Typography>
        </View>
      </CardSurface>
      <View style={styles.actions}>
        {actions.map((action) => (
          <Button
            key={action.route}
            label={action.label}
            icon={action.icon}
            iconPosition="end"
            variant="secondary"
            fullWidth
            onPress={() => router.push(action.route as never)}
          />
        ))}
      </View>
    </NovaPage>
  );
}

export function PlaceholderScreen({ title, message, inTab = false }: { title: string; message: string; inTab?: boolean }) {
  const router = useRouter();
  return (
    <NovaPage
      edges={inTab ? [] : undefined}
      style={inTab ? { paddingBottom: 140 } : undefined}
    >
      <PageHeader title={title} onBack={() => router.back()} />
      <CardSurface style={styles.placeholder}>
        <NovaIcon name="information-circle-outline" size="lg" />
        <Typography variant="body" align="center" color="#64748B">{message}</Typography>
      </CardSurface>
    </NovaPage>
  );
}

const styles = StyleSheet.create({
  intro: { flexDirection: "row", alignItems: "center", gap: 12 },
  copy: { flex: 1, gap: 4 },
  actions: { gap: 12, marginTop: 24 },
  placeholder: { alignItems: "center", gap: 12, paddingVertical: 32 },
});
