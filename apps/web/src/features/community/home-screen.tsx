import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { Tabs } from "#/components/ui/tabs";
import { Nothing } from "#/features/create/nothing";
import { useTranslation } from "#/lib/use-translation";
import { CommunityFacts, Rules } from "./about";
import { NS, useAnnouncements } from "./api";
import { Boards } from "./boards";
import { useMakeHere } from "./community-actions";
import { useCurrentCommunity, useReadsMembers } from "./context";
import { CommunityProfile } from "./header";
import { HOME_TABS, type HomeSearch } from "./home-search";
import { MembersTab } from "./members";
import { PlansTab } from "./plans-tab";
import { ThreadCard } from "./thread-card";

/** A community's front page: the header, then its boards, events, announcements, members and rules. */
export function HomeScreen({
  search,
  onSearchChange,
}: {
  search: HomeSearch;
  onSearchChange(next: HomeSearch): void;
}) {
  const { t } = useTranslation(NS);
  const c = useCurrentCommunity();
  const tab = search.tab ?? "boards";
  const readsMembers = useReadsMembers(c);
  // The directory is for members; everything else follows the community.
  const tabs = HOME_TABS.filter((each) => each !== "members" || readsMembers);
  return (
    <CommunityProfile
      community={c}
      channelId={tab === "boards" ? search.channel : undefined}
      tabs={
        <Tabs
          items={tabs.map((value) => ({ value, label: t(`tabs.${value}`) }))}
          value={tab}
          onChange={(next) => onSearchChange(next === "boards" ? {} : { tab: next })}
        />
      }
      aside={
        tab !== "about" && (
          <>
            <Rules community={c} />
            <CommunityFacts community={c} />
          </>
        )
      }
    >
      {tab === "boards" && (
        <Boards
          community={c}
          search={search}
          onSearchChange={(next) => onSearchChange({ ...next, tab: undefined })}
        />
      )}
      {tab === "events" && <PlansTab community={c} />}
      {tab === "news" && <AnnouncementsTab />}
      {tab === "members" && readsMembers && <MembersTab community={c} />}
      {tab === "about" && (
        <div className="flex flex-col gap-4">
          <Rules community={c} />
          <CommunityFacts community={c} />
        </div>
      )}
    </CommunityProfile>
  );
}

function AnnouncementsTab() {
  const { t } = useTranslation(NS);
  const c = useCurrentCommunity();
  const announcements = useAnnouncements(c.id);
  const make = useMakeHere(c, "thread");
  if (notRead(announcements))
    return <NotRead query={announcements} loading={<Skeleton className="h-28" />} />;
  if (announcements.items?.length === 0)
    return make ? (
      <Nothing of="communityNews" {...make} />
    ) : (
      <EmptyState emoji="📣" title={t("news.empty")} body={t("news.emptyBody")} />
    );
  return (
    <div className="flex flex-col gap-2">
      {announcements.items?.map((thread) => (
        <ThreadCard key={thread.id} thread={thread} handle={c.handle} />
      ))}
      <LoadMore query={announcements} />
    </div>
  );
}
