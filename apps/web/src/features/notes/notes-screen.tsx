import { NOTES_TABS, type NotesTab } from "@tokuly/core/notes";
import { type ReactNode, useRef } from "react";
import { Tabs } from "#/components/ui/tabs";
import { Nothing } from "#/features/create/nothing";
import { useTranslation } from "#/lib/use-translation";
import { NotesPage, useNotesFrom } from "./shell";
import { Timeline, type TimelineHandle } from "./timeline";
import { TrendingHashtags, TrendingNotes } from "./trending";

/**
 * The notes home, as the app's: the friends' timeline with their stories above
 * it, who the viewer follows, everyone's public notes and the notes that
 * mention the viewer, with trends beside them.
 */
export function NotesScreen({
  tab = "home",
  onTabChange,
  top,
}: {
  tab?: NotesTab;
  onTabChange(tab: NotesTab): void;
  /** Shown above the friends' timeline: the story tray. */
  top?: ReactNode;
}) {
  const { t } = useTranslation("notes");
  const timeline = useRef<TimelineHandle>(null);
  useNotesFrom();

  return (
    <NotesPage
      title={t("title")}
      section="notes"
      onRefresh={() => timeline.current?.refresh() ?? Promise.resolve()}
      toolbar={
        <Tabs<NotesTab>
          items={NOTES_TABS.map((value) => ({ value, label: t(`tabs.${value}`) }))}
          value={tab}
          onChange={onTabChange}
        />
      }
      aside={
        <div className="sticky top-44 flex flex-col gap-4">
          <TrendingHashtags layout="panel" />
        </div>
      }
    >
      {tab === "home" && top}
      {tab === "global" && (
        <div className="lg:hidden">
          <TrendingHashtags layout="strip" />
        </div>
      )}
      {tab === "global" && <TrendingNotes />}
      {tab === "home" && (
        <Timeline
          key="home"
          ref={timeline}
          source={{ kind: "home" }}
          live
          empty={<Nothing of="notesHome" />}
        />
      )}
      {tab === "following" && (
        <Timeline
          key="following"
          ref={timeline}
          source={{ kind: "following" }}
          live
          empty={<Nothing of="notesFollowing" />}
        />
      )}
      {tab === "global" && (
        <Timeline
          key="global"
          ref={timeline}
          source={{ kind: "global" }}
          empty={<Nothing of="notesEveryone" />}
        />
      )}
      {tab === "mentions" && (
        <Timeline
          key="mentions"
          ref={timeline}
          source={{ kind: "mentions" }}
          live
          empty={<Nothing of="mentions" />}
        />
      )}
    </NotesPage>
  );
}
