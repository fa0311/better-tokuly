import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { LEGAL_DOCUMENTS, openLegal } from "#/lib/legal";

/** The operator's documents, as one quiet line under a signed-out form (the web's `LegalLinks`). */
export function LegalLinks({ testID }: { testID: string }) {
  const { t } = useTranslation("settings");
  return (
    <View className="flex-row flex-wrap justify-center gap-x-4">
      {LEGAL_DOCUMENTS.map((name) => (
        <Text
          key={name}
          testID={`${testID}-${name}`}
          accessibilityRole="link"
          className="py-3 text-sm text-ink-soft underline"
          onPress={() => openLegal(name)}
        >
          {t(`sections.${name}.title`)}
        </Text>
      ))}
    </View>
  );
}
