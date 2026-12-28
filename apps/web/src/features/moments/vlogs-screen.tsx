import { Link } from "@tanstack/react-router";
import type { moments } from "@tokuly/api";
import { vlogHours } from "@tokuly/core/moments";
import { ChevronRight, Play } from "lucide-react";
import { useEffect, useEffectEvent, useState } from "react";
import { Button } from "#/components/ui/button";
import { LoadFailed } from "#/components/ui/load-failed";
import { LoadMore } from "#/components/ui/load-more";
import { NewLink } from "#/components/ui/new-button";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { SelectField } from "#/components/ui/select";
import { Tabs } from "#/components/ui/tabs";
import { Nothing } from "#/features/create/nothing";
import { useAccountToday } from "#/lib/account-time";
import { useTranslation } from "#/lib/use-translation";
import { useFriendVlogs, useGroupVlogs, useVlogGroups } from "./api";
import { VlogPlayer } from "./vlog-player";
import { Hour, TILES } from "./vlog-tile";

export type VlogTab = "friends" | "groups";

/**
 * The 2-second vlog: friends' clips of the last 24 hours by the hour, a group chat's the same way,
 * and the way to film one. The caller's own days are a kind of ふりかえり (`#/features/lookback`).
 */
export function VlogsScreen({
  tab,
  onTabChange,
  group,
  onGroupChange,
}: {
  tab: VlogTab;
  onTabChange(tab: VlogTab): void;
  /** The group chat shown; `undefined`: the one with the latest vlog. */
  group: string | undefined;
  onGroupChange(group: string): void;
}) {
  const { t } = useTranslation("moments");
  return (
    <Page
      title={t("common:nav.notes")}
      section="notes"
      oneColumn
      actions={
        <NewLink
          to="/vlog/new"
          search={tab === "groups" && group ? { group } : {}}
          data-testid="vlog-capture"
        >
          {t("vlog.capture")}
        </NewLink>
      }
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <Tabs<VlogTab>
          value={tab}
          onChange={onTabChange}
          items={[
            { value: "friends", label: t("vlog.tabs.friends") },
            { value: "groups", label: t("vlog.tabs.groups") },
          ]}
        />
        <Link
          to="/lookback"
          search={{ kind: "vlog" }}
          className="flex min-h-11 items-center gap-0.5 font-bold text-brand-strong"
          data-testid="vlog-own"
        >
          {t("vlog.tabs.mine")}
          <ChevronRight className="size-4" aria-hidden />
        </Link>
      </div>
      {tab === "friends" ? (
        <FriendVlogs />
      ) : (
        <GroupVlogs group={group} onGroupChange={onGroupChange} />
      )}
    </Page>
  );
}

function FriendVlogs() {
  const today = useAccountToday();
  const friends = useFriendVlogs();
  if (notRead(friends))
    return <NotRead query={friends} namespace="moments" loading={<HoursSkeleton />} />;
  const hours = vlogHours(friends.data?.pages.flatMap((page) => page.vlogs) ?? []);
  if (hours.length === 0) return <Nothing of="friendsVlogs" />;
  return (
    <div className="flex flex-col gap-5" data-testid="friend-vlogs">
      {hours.map((hour) => (
        <Hour key={`${hour.date}-${hour.hour}`} hour={hour} today={today} />
      ))}
      <LoadMore query={friends} />
    </div>
  );
}

function GroupVlogs({
  group,
  onGroupChange,
}: {
  group: string | undefined;
  onGroupChange(group: string): void;
}) {
  const { t } = useTranslation("moments");
  const groups = useVlogGroups();
  const chosen = groups.data?.find(({ conversationId }) => conversationId === group);
  // The first is chosen once, in the address: a vlog that comes in does not change the group shown.
  const first = groups.data?.[0]?.conversationId;
  const choose = useEffectEvent(onGroupChange);
  useEffect(() => {
    if (!chosen && first) choose(first);
  }, [chosen, first]);
  if (groups.isLoadingError)
    return (
      <LoadFailed error={groups.error} retry={() => void groups.refetch()} namespace="moments" />
    );
  if (groups.data?.length === 0) return <Nothing of="vlogGroups" />;
  if (!groups.data || !chosen) return <HoursSkeleton />;
  return (
    <div className="flex flex-col gap-4" data-testid="group-vlogs">
      <SelectField
        label={t("vlog.group")}
        value={chosen.conversationId}
        onChange={onGroupChange}
        options={groups.data.map(({ conversationId, name, count }) => ({
          value: conversationId,
          label: count ? t("vlog.groupCount", { name, count }) : name,
        }))}
      />
      <GroupHours key={chosen.conversationId} conversationId={chosen.conversationId} />
    </div>
  );
}

function GroupHours({ conversationId }: { conversationId: string }) {
  const { t } = useTranslation("moments");
  const today = useAccountToday();
  const group = useGroupVlogs(conversationId);
  const [playing, setPlaying] = useState<moments.Vlog[]>();
  const vlogs = group.data?.pages.flatMap((page) => page.vlogs) ?? [];
  return (
    <>
      <Button
        variant="secondary"
        block
        icon={<Play className="size-4" />}
        disabled={vlogs.length === 0}
        onClick={() => setPlaying(vlogs.toReversed())}
      >
        {t("vlog.playGroup")}
      </Button>
      {notRead(group) ? (
        <NotRead query={group} namespace="moments" loading={<HoursSkeleton />} />
      ) : vlogs.length === 0 ? (
        <EmptyState emoji="🎞️" title={t("vlog.groupEmpty")} body={t("vlog.groupEmptyBody")} />
      ) : (
        <div className="flex flex-col gap-5">
          {vlogHours(vlogs).map((hour) => (
            <Hour key={`${hour.date}-${hour.hour}`} hour={hour} today={today} />
          ))}
          <LoadMore query={group} />
        </div>
      )}
      <VlogPlayer vlogs={playing} onClose={() => setPlaying(undefined)} />
    </>
  );
}

function HoursSkeleton() {
  return (
    <div>
      <Skeleton className="mb-2 h-5 w-24" />
      <div className={TILES}>
        <Skeleton className="aspect-[3/4]" />
        <Skeleton className="aspect-[3/4]" />
        <Skeleton className="aspect-[3/4]" />
      </div>
    </div>
  );
}
