import { Plus } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable } from "react-native";
import { sticker, useTheme } from "#/lib/theme";
import { openCreate } from "./store";

/** The ink on lime, the same in both themes. */
const ON_LIME = "#17122b";

/** The one create button of the app, as the web's: beside the primary items, the same on every tab. */
export function CreateButton() {
  const { t } = useTranslation("common");
  const { colors } = useTheme();
  return (
    <Pressable
      testID="create"
      accessibilityRole="button"
      accessibilityLabel={t("actions.create")}
      onPress={openCreate}
      className="size-12 items-center justify-center rounded-full bg-lime active:opacity-75"
      style={sticker(colors, "sm")}
    >
      <Plus size={24} strokeWidth={3} color={ON_LIME} />
    </Pressable>
  );
}
