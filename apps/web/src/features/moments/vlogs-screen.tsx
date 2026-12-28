import { Link } from "@tanstack/react-router";
import type { moments } from "@tokuly/api";
import { shiftDay } from "@tokuly/core/history";
import {
  type VlogHour,
  vlogDayLabel,
  vlogHourLabel,
  vlogHours,
  vlogTime,
} from "@tokuly/core/moments";
import { CalendarDays, ChevronLeft, ChevronRight, Film, Play } from "lucide-react";
import { useEffect, useEffectEvent, useState } from "react";
import { useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Button, buttonLook } from "#/components/ui/button";
import { LoadFailed } from "#/components/ui/load-failed";
import { LoadMore } from "#/components/ui/load-more";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { SelectField } from "#/components/ui/select";
import { Tabs } from "#/components/ui/tabs";
import { Nothing } from "#/features/create/nothing";
import { EmojiText } from "#/features/emoji";
import { useAccountToday } from "#/lib/account-time";
import { cn } from "#/lib/cn";
import { pictureUrl } from "#/lib/picture";
import { useTranslation } from "#/lib/use-translation";
import { useFriendVlogs, useGroupVlogs, useMyVlogs, useVlogGroups } from "./api";
import { DayVideoButton } from "./day-video";
import { VlogCalendarDialog } from "./vlog-calendar";
import { VlogPlayer } from "./vlog-player";

export type VlogTab = "friends" | "groups" | "mine";

/**
 * The 2-second vlog: friends' clips of the last 24 hours by the hour, a group chat's the same way,
 * the caller's own days as a log that plays through, and the way to film one.
 */
export function VlogsScreen({
  tab,
  onTabChange,
  group,
  onGroupChange,
  day,
  onDayChange,
}: {
  tab: VlogTab;
  onTabChange(tab: VlogTab): void;
  /** The group chat shown; `undefined`: the one with the latest vlog. */
  group: string | undefined;
  onGroupChange(group: string): void;
  day: string | undefined;
  /** `undefined`: today. */
  onDayChange(day: string | undefined): void;
}) {
  const { t } = useTranslation("moments");
  return (
    <Page title={t("common:nav.plans")} section="plans" oneColumn>
      <Link
        to="/vlog/new"
        search={tab === "groups" && group ? { group } : {}}
        className={cn(buttonLook({ variant: "lime", size: "lg", block: true }), "mb-4")}
        data-testid="vlog-capture"
      >
        <Film className="size-5" />
        {t("vlog.capture")}
      </Link>
      <Tabs<VlogTab>
        className="mb-4 self-start"
        value={tab}
        onChange={onTabChange}
        items={[
          { value: "friends", label: t("vlog.tabs.friends") },
          { value: "groups", label: t("vlog.tabs.groups") },
          { value: "mine", label: t("vlog.tabs.mine") },
        ]}
      />
      {tab === "friends" ? (
        <FriendVlogs />
      ) : tab === "groups" ? (
        <GroupVlogs group={group} onGroupChange={onGroupChange} />
      ) : (
        <MyVlogs day={day} onDayChange={onDayChange} />
      )}
    </Page>
  );
}

function FriendVlogs() {
  const today = useAccountToday();
  const friends = useFriendVlogs();
  if (friends.isPending) return <HoursSkeleton />;
  if (friends.isLoadingError)
    return (
      <LoadFailed error={friends.error} retry={() => void friends.refetch()} namespace="moments" />
    );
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
      {group.isPending ? (
        <HoursSkeleton />
      ) : group.isLoadingError ? (
        <LoadFailed error={group.error} retry={() => void group.refetch()} namespace="moments" />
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

function MyVlogs({
  day,
  onDayChange,
}: {
  day: string | undefined;
  onDayChange(day: string | undefined): void;
}) {
  const { t, i18n } = useTranslation("moments");
  const today = useAccountToday();
  // Never a day to come, whatever the address says.
  const date = day && day < today ? day : today;
  const show = (next: string) => onDayChange(next === today ? undefined : next);
  const mine = useMyVlogs(date);
  const vlogs = mine.data ?? [];
  const [choosing, setChoosing] = useState(false);
  const [playing, setPlaying] = useState<moments.Vlog[]>();

  return (
    <div className="flex flex-col gap-4" data-testid="my-vlogs">
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          aria-label={t("vlog.previousDay")}
          onClick={() => show(shiftDay(date, -1))}
        >
          <ChevronLeft className="size-6" />
        </Button>
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => setChoosing(true)}
          className="pressable min-w-0 flex-1 rounded-2xl px-2 py-1 text-center hover:bg-surface-2"
          data-testid="vlog-day"
        >
          <span className="flex items-center justify-center gap-1.5 font-black">
            <CalendarDays className="size-4 shrink-0" aria-hidden />
            <span className="truncate">{vlogDayLabel(i18n, date, today)}</span>
          </span>
          {/* Its line is there while the day is still being read. */}
          <span className={cn("block text-xs text-ink-soft", !mine.data && "invisible")}>
            {t("vlog.dayCount", { count: vlogs.length })}
          </span>
        </button>
        <Button
          variant="ghost"
          size="icon"
          aria-label={t("vlog.nextDay")}
          disabled={date === today}
          onClick={() => show(shiftDay(date, 1))}
        >
          <ChevronRight className="size-6" />
        </Button>
      </div>
      <Button
        variant="secondary"
        block
        icon={<Play className="size-4" />}
        disabled={vlogs.length === 0}
        onClick={() => setPlaying(vlogs)}
      >
        {t("vlog.playDay")}
      </Button>
      <DayVideoButton key={date} date={date} empty={vlogs.length === 0} />
      {mine.isPending ? (
        <HoursSkeleton />
      ) : mine.isLoadingError ? (
        <LoadFailed error={mine.error} retry={() => void mine.refetch()} namespace="moments" />
      ) : vlogs.length === 0 ? (
        <EmptyState emoji="🎞️" title={t("vlog.mineEmpty")} body={t("vlog.mineEmptyBody")} />
      ) : (
        <div className="flex flex-col gap-5">
          {vlogHours(vlogs).map((hour) => (
            <Hour key={hour.hour} hour={hour} />
          ))}
        </div>
      )}
      <VlogCalendarDialog
        open={choosing}
        onClose={() => setChoosing(false)}
        date={date}
        today={today}
        onChoose={(next) => {
          setChoosing(false);
          show(next);
        }}
      />
      <VlogPlayer vlogs={playing} onClose={() => setPlaying(undefined)} />
    </div>
  );
}

/** One hour's clips under its heading; with `today` the heading names the day too (others' hours span two). */
function Hour({ hour, today }: { hour: VlogHour; today?: string }) {
  const { i18n } = useTranslation("moments");
  return (
    <section data-testid="vlog-hour">
      <h2 className="mb-2 text-sm font-black text-ink-soft">{vlogHourLabel(i18n, hour, today)}</h2>
      <ul className={TILES}>
        {hour.vlogs.map((vlog) => (
          <li key={vlog.id}>
            <VlogTile vlog={vlog} />
          </li>
        ))}
      </ul>
    </section>
  );
}

const TILES = "grid grid-cols-3 gap-2 sm:grid-cols-4";

function VlogTile({ vlog }: { vlog: moments.Vlog }) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("moments");
  const { id, author, caption, mine, video } = vlog;
  const time = vlogTime(vlog, i18n.language);
  const name = nameOf({ user: author }) || t("vlog.someone");
  const poster = pictureUrl(video?.poster, 200);
  return (
    <Link
      to="/vlog/$vlogId"
      params={{ vlogId: id }}
      aria-label={mine ? t("vlog.ownCard", { time }) : t("vlog.openCard", { name })}
      className="pressable relative block aspect-[3/4] overflow-hidden rounded-2xl bg-surface-3"
      style={{ background: video?.poster?.dominantColor || undefined }}
      data-testid="vlog-tile"
    >
      {poster && (
        <img
          src={poster}
          alt=""
          loading="lazy"
          className="absolute inset-0 size-full object-cover"
        />
      )}
      <span className="absolute inset-x-0 bottom-0 flex flex-col gap-0.5 bg-black/50 px-2 py-1.5 text-white">
        <span className="flex items-center gap-1 text-xs font-bold">
          {!mine && <Avatar user={author} size="xs" />}
          <span className="min-w-0 truncate">{mine ? time : name}</span>
        </span>
        {caption && (
          <span className="truncate text-[11px]">
            <EmojiText text={caption} />
          </span>
        )}
      </span>
    </Link>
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
