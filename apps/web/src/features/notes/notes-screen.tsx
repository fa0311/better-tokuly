import { type ReactNode, useRef } from "react";
import { Button } from "#/components/ui/button";
import { EmptyState } from "#/components/ui/page";
import { Tabs } from "#/components/ui/tabs";
import { useTranslation } from "#/lib/use-translation";
import { openCompose } from "./compose-store";
import { useHomeFeed } from "./feed/api";
import { HomeFeed, hasMoreThanNotes } from "./feed/home-feed";
import type { NotesTab } from "./notes-search";
import { ComposeButton, NotesPage } from "./shell";
import { Timeline, type TimelineHandle, TimelineSkeleton } from "./timeline";
import { TrendingHashtags, TrendingNotes } from "./trending";

/**
 * The notes home: the mixed feed of what friends posted and did (when there
 * is more to it than notes), the friends timeline, everyone's public notes
 * and the notes that mention the viewer, with trends beside them.
 */
export function NotesScreen({
  tab: chosen,
  onTabChange,
  top,
}: {
  tab?: NotesTab;
  onTabChange(
    tab: NotesTab,
  ): void /** Shown above the list on the feed and friends tabs: the story tray. */;
  top?: ReactNode;
}) {
  const { t } = useTranslation("notes");
  const timeline = useRef<TimelineHandle>(null);
  const feed = useHomeFeed();
  const mixed = hasMoreThanNotes(feed.data?.pages[0]?.cards ?? []);
  // The feed tab exists only when the feed has more than notes; until that is known, nothing is picked for the viewer.
  const tab: NotesTab | undefined =
    chosen === "feed" && !mixed && !feed.isPending
      ? "home"
      : (chosen ?? (feed.isPending ? undefined : mixed ? "feed" : "home"));

  const items = [
    ...(mixed || chosen === "feed" ? [{ value: "feed" as const, label: t("tabs.feed") }] : []),
    { value: "home" as const, label: t("tabs.home") },
    { value: "following" as const, label: t("tabs.following") },
    { value: "global" as const, label: t("tabs.global") },
    { value: "mentions" as const, label: t("tabs.mentions") },
  ];
  const writeFirst = (
    <Button variant="lime" onClick={() => openCompose()}>
      {t("empty.write")}
    </Button>
  );

  return (
    <NotesPage
      waitFor={[feed]}
      title={t("title")}
      section="notes"
      onRefresh={() => timeline.current?.refresh() ?? Promise.resolve()}
      toolbar={
        // Which tabs there are is known with the feed: until then the rail keeps its line.
        <Tabs<NotesTab>
          className={feed.isLoading ? "invisible" : undefined}
          items={items}
          value={tab ?? "home"}
          onChange={onTabChange}
        />
      }
      aside={
        <div className="sticky top-44 flex flex-col gap-4">
          <TrendingHashtags layout="panel" />
        </div>
      }
    >
      {(tab === "feed" || tab === "home") && top}
      {tab === "global" && (
        <div className="lg:hidden">
          <TrendingHashtags layout="strip" />
        </div>
      )}
      {tab === "global" && <TrendingNotes />}
      {tab === undefined && <TimelineSkeleton />}
      {tab === "feed" && (
        <HomeFeed
          ref={timeline}
          empty={
            <EmptyState
              emoji="🫧"
              title={t("empty.feed")}
              body={t("empty.feedBody")}
              action={writeFirst}
            />
          }
        />
      )}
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
