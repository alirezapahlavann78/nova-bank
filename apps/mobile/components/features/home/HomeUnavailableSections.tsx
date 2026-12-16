import { View } from "react-native";
import { useRouter } from "expo-router";
import { Button, CardSurface, SectionHeader, Typography } from "../../ui/nova";
import { HOME_UNAVAILABLE } from "../../../utils/homeFinance";
import { homeFinanceStyles as styles } from "./HomeFinanceSection";
export function HomeUnavailableSections() {
  const router = useRouter();
  return (
    <>
      {HOME_UNAVAILABLE.map((section) => (
        <View key={section.id} testID={`home-${section.id}-unavailable`} style={styles.stack}>
          <SectionHeader title={section.title} />
          <CardSurface style={styles.card}>
            <Typography variant="cardTitle" align="right">
              در خانه در دسترس نیست
            </Typography>
            <Typography variant="bodySmall" align="right">
              {section.message}
            </Typography>
            <Button
              variant="secondary"
              label={`رفتن به ${section.title}`}
              onPress={() => router.push(section.route as never)}
            />
          </CardSurface>
        </View>
      ))}
    </>
  );
}
