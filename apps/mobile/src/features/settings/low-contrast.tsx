import { TriangleAlert } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { useTheme } from "#/lib/theme";

/** On a colour of the theme editor that leaves text hard to read. */
export function LowContrast() {
  const { t } = useTranslation("themeEditor");
  const { colors } = useTheme();
  return (
    <View className="flex-row items-center gap-0.5">
      <TriangleAlert size={12} color={colors["word-danger"]} />
      <Text className="text-xs font-bold text-danger">{t("contrast.low")}</Text>
    </View>
  );
}
