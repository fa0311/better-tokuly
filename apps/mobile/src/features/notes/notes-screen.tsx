import { NOTES_TABS, type NotesTab } from "@tokuly/core/notes";
import { router } from "expo-router";
import { PenLine } from "lucide-react-native";
import { type ReactElement, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { IconButton } from "#/components/icon-button";
import { TabPages, Tabs } from "#/components/tabs";
import { useTheme } from "#/lib/theme";
import { composeHref } from "./compose-href";
import { Timeline } from "./timeline";

/**
 * The notes home, as the web's: the friends' timeline with their stories
 * above it, who the viewer follows, everyone's public notes and the notes that
 * mention the viewer. Writing is the pen; lists, antennas, channels and the
 * rest are the section's own pages (`SectionSwitcher`).
 */
export function NotesScreen({
  top,
  over,
}: {
  /** Above the friends' timeline, scrolling with it: the story tray. */
  top?: ReactElement;
  /** Over the foot of the friends' timeline: a story on its way up. */
  over?: ReactElement;
}) {
  const { t } = useTranslation("notes");
  const { colors } = useTheme();
  const [tab, setTab] = useState<NotesTab>("home");
  return (
    <View className="flex-1 bg-bg" testID="notes-screen">
      <View className="px-4 pt-3 pb-2">
        <Tabs
          testID="notes-tab"
          items={NOTES_TABS.map((value) => ({ value, label: t(`tabs.${value}`) }))}
          value={tab}
          onChange={setTab}
        />
      </View>
      <TabPages testID="notes-pages" values={NOTES_TABS} value={tab} onChange={setTab}>
        {(page) => (
          <View className="flex-1">
            <Timeline
              source={{ kind: page }}
              header={page === "home" ? top : undefined}
              empty={{
                emoji: page === "mentions" ? "📮" : "📝",
                title: t(`empty.${page}`),
                body: t(`empty.${page}Body`),
              }}
              testID="notes-timeline"
            />
            {page === "home" && over}
          </View>
        )}
      </TabPages>
      <View className="absolute right-5 bottom-5">
        <IconButton
          testID="notes-compose"
          look="primary"
          label={t("compose.open")}
          icon={<PenLine color={colors["on-brand"]} size={24} />}
          onPress={() => router.push(composeHref())}
        />
      </View>
    </View>
  );
}
