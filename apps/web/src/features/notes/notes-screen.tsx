import { NOTES_TABS, type NotesTab } from "@tokuly/core/notes";
import { type ReactNode, useRef } from "react";
import { Button } from "#/components/ui/button";
import { EmptyState } from "#/components/ui/page";
import { Tabs } from "#/components/ui/tabs";
import { useTranslation } from "#/lib/use-translation";
import { openCompose } from "./compose-store";
import { ComposeButton, NotesPage } from "./shell";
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
  const writeFirst = (
    <Button variant="lime" onClick={() => openCompose()}>
      {t("empty.write")}
    </Button>
  );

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
          empty={
            <EmptyState
              emoji="📝"
              title={t("empty.home")}
              body={t("empty.homeBody")}
              action={writeFirst}
            />
          }
        />
      )}
      {tab === "following" && (
        <Timeline
          key="following"
          ref={timeline}
          source={{ kind: "following" }}
          live
          empty={
            <EmptyState emoji="👀" title={t("empty.following")} body={t("empty.followingBody")} />
          }
        />
      )}
      {tab === "global" && (
        <Timeline
          key="global"
          ref={timeline}
          source={{ kind: "global" }}
          empty={
            <EmptyState
              emoji="🌏"
              title={t("empty.global")}
              body={t("empty.globalBody")}
              action={writeFirst}
            />
          }
        />
      )}
      {tab === "mentions" && (
        <Timeline
          key="mentions"
          ref={timeline}
          source={{ kind: "mentions" }}
          live
          empty={
            <EmptyState emoji="💬" title={t("empty.mentions")} body={t("empty.mentionsBody")} />
          }
        />
      )}
      <ComposeButton />
    </NotesPage>
  );
}
