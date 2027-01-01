import { type FeedContext, feedTitle } from "@tokuly/core/shorts";
import { Stack } from "expo-router";
import { LayoutGrid } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { IconButton } from "#/components/icon-button";
import { openTab } from "#/features/navigation/tabs-under";

/** Over a short opened from somewhere else, as on the web: the list it is played in, and the way to the feed. */
export function ShortHeader({ context }: { context: FeedContext }) {
  const { t } = useTranslation("shorts");
  return (
    <Stack.Screen
      options={{
        title: feedTitle(t, context),
        headerRight: () => (
          <IconButton
            testID="shorts-to-feed"
            look="glass"
            label={t("bar.feed")}
            icon={<LayoutGrid color="white" size={20} />}
            onPress={() => openTab("shorts?section=shorts")}
          />
        ),
      }}
    />
  );
}
