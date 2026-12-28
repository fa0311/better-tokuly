import type { EmptyId } from "@tokuly/core/actions/empty";
import { NOTES_TABS, type NotesTab } from "@tokuly/core/notes";
import { type ReactElement, useRef } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { TabPages, Tabs } from "#/components/tabs";
import { Nothing } from "#/features/create/nothing";
import { useTabParam } from "#/lib/tab-param";
import { RefreshButton } from "./refresh-button";
import { Timeline, type TimelineHandle } from "./timeline";
import { EveryonesTimeline } from "./trending";

const EMPTY = {
  home: "notesHome",
  following: "notesFollowing",
  global: "notesEveryone",
  mentions: "mentions",
} as const satisfies Record<NotesTab, EmptyId>;

/**
 * The notes home, as the web's: the friends' timeline with their stories
 * above it, who the viewer follows, everyone's public notes and the notes that
 * mention the viewer, with what people talk about right now above everyone's. Writing is the
 * create button's; lists, antennas, channels and the rest are the section's own pages (`SectionSwitcher`).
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
  const [tab, setTab] = useTabParam(NOTES_TABS, "home");
  const timelines = useRef<Partial<Record<NotesTab, TimelineHandle | null>>>({});
  return (
    <View className="flex-1 bg-bg" testID="notes-screen">
      <View className="flex-row items-center gap-1 pt-3 pr-2 pb-2 pl-4">
        <View className="flex-1">
          <Tabs
            testID="notes-tab"
            items={NOTES_TABS.map((value) => ({ value, label: t(`tabs.${value}`) }))}
            value={tab}
            onChange={setTab}
          />
        </View>
        <RefreshButton refresh={() => timelines.current[tab]?.refresh()} />
      </View>
      <TabPages testID="notes-pages" values={NOTES_TABS} value={tab} onChange={setTab}>
        {(page) => {
          const ref = (timeline: TimelineHandle | null) => {
            timelines.current[page] = timeline;
          };
          const empty = <Nothing of={EMPTY[page]} runs={{ readNotes: () => setTab("global") }} />;
          return (
            <View className="flex-1">
              {page === "global" ? (
                <EveryonesTimeline ref={ref} empty={empty} testID="notes-timeline" />
              ) : (
                <Timeline
                  ref={ref}
                  source={{ kind: page }}
                  header={page === "home" ? top : undefined}
                  empty={empty}
                  testID="notes-timeline"
                />
              )}
              {page === "home" && over}
            </View>
          );
        }}
      </TabPages>
    </View>
  );
}
