import { Link } from "@tanstack/react-router";
import { live } from "@tokuly/api";
import { formatDate } from "@tokuly/core/format";
import { imageUrl } from "@tokuly/core/media";
import { Clapperboard, Plus, Radio, Zap } from "lucide-react";
import { Heading } from "#/components/ui/block";
import { Chip } from "#/components/ui/card";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { Held } from "#/components/ui/held";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { Nothing } from "#/features/create/nothing";
import { EmojiText } from "#/features/emoji";
import { StatusChip } from "#/features/live/studio/shared";
import { useAccountTimeZone } from "#/lib/account-time";
import { useTranslation } from "#/lib/use-translation";
import { useVisitState } from "#/lib/visit";
import { ChannelHeading } from "./channel-heading";
import { ChannelPicker } from "./channel-picker";
import { useStudioChannel } from "./channel-selection";
import { RECENT_PER_FORMAT, useOverviewWork } from "./overview-data";
import {
  filterWork,
  recentWork,
  type StudioWork,
  type WorkFilter,
  workDestination,
} from "./overview-model";
import { StudioPage } from "./studio-page";
import { StudioWelcome } from "./studio-welcome";

const { StreamStatus } = live;

const CREATE_ACTIONS = [
  {
    to: "/studio/upload",
    params: undefined,
    label: "video:studio.upload.action",
    icon: Clapperboard,
  },
  { to: "/shorts/new", params: undefined, label: "shorts:bar.post", icon: Zap },
  {
    to: "/studio/live/$streamId",
    params: { streamId: "new" },
    label: "live:studio.new",
    icon: Radio,
  },
] as const;

const FORMAT = {
  video: { icon: Clapperboard, label: "video:app.hub" },
  shorts: { icon: Zap, label: "shorts:hubTile" },
  live: { icon: Radio, label: "live:browse.title" },
} as const;

const STATE_TONES = {
  draft: "quiet",
  processing: "brandSoft",
  failed: "danger",
  scheduled: "sun",
  published: "lime",
} as const;

/** Where a thing stands, in the word and colour its own list has. */
function WorkStateChip({ item }: { item: StudioWork }) {
  const { t } = useTranslation("video");
  const { state } = item;
  if (item.format === "live" || state === "live" || state === "ended")
    return (
      <StatusChip
        status={
          state === "live"
            ? StreamStatus.LIVE
            : state === "ended"
              ? StreamStatus.ENDED
              : StreamStatus.UPCOMING
        }
      />
    );
  return <Chip tone={STATE_TONES[state]}>{t(`studio.state.${state}`)}</Chip>;
}

export function StudioOverview() {
  const { t } = useTranslation("video");
  const { query, channels, channel, maxChannels } = useStudioChannel();
  const channelId = channel?.summary?.id;
  if (!query.isPending && !query.isLoadingError && !channelId) return <StudioWelcome />;
  return (
    <StudioPage>
      {notRead(query) ? (
        <NotRead
          query={query}
          namespace="video"
          loading={
            <Held>
              <Skeleton className="h-80 rounded-card" />
            </Held>
          }
        />
      ) : channel && channelId ? (
        <>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <ChannelPicker channels={channels} selectedId={channelId} className="sm:flex-1" />
            {channels.length < maxChannels && (
              <Link
                to="/studio/channels/new"
                className="inline-flex min-h-9 shrink-0 items-center gap-1.5 self-end rounded-full px-2 text-sm font-bold text-brand-strong hover:bg-surface-2 sm:self-center"
              >
                <Plus className="size-4" aria-hidden />
                {t("studio.overview.moreChannels")}
              </Link>
            )}
          </div>
          <ChannelHeading channel={channel} />
          <div className="mt-5">
            <CreateActions />
          </div>
          <RecentWork key={channelId} channelId={channelId} />
        </>
      ) : null}
    </StudioPage>
  );
}

function CreateActions() {
  const { t } = useTranslation(["video", "shorts", "live"]);
  return (
    <nav className="grid grid-cols-3 gap-2" aria-label={t("video:studio.overview.create")}>
      {CREATE_ACTIONS.map(({ to, params, label, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          params={params as never}
          className="pressable sticker-sm flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-2xl bg-surface px-1.5 py-1 text-center text-xs leading-tight font-black hover:bg-surface-2 sm:min-h-11 sm:flex-row sm:justify-start sm:gap-2.5 sm:px-3.5 sm:text-left sm:text-sm"
        >
          <Icon className="size-4 shrink-0 text-brand-strong sm:size-5" aria-hidden />
          {t(label)}
        </Link>
      ))}
    </nav>
  );
}

function RecentWork({ channelId }: { channelId: string }) {
  const { t } = useTranslation("video");
  const [filter, setFilter] = useVisitState<WorkFilter>("creator works", "all");
  // Unread is quiet: those of the three that failed are drawn under the list, as `failed`.
  const { videos, shortItems, streams } = useOverviewWork(channelId);
  const queries = [videos, shortItems, streams];
  const failed = queries.filter((query) => query.isLoadingError);
  const loading = queries.some((query) => query.isPending);
  const items = filterWork(
    recentWork({
      videos: videos.data ?? [],
      shortItems: shortItems.data ?? [],
      streams: streams.data ?? [],
    }),
    filter,
  );
  return (
    <section className="mt-7" aria-labelledby="recent-studio-work" aria-busy={loading}>
      <div className="mb-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <Heading id="recent-studio-work">{t("studio.overview.recent")}</Heading>
        <p className="text-xs font-bold text-ink-soft">
          {t("studio.overview.scope", { count: RECENT_PER_FORMAT })}
        </p>
      </div>
      <ChoiceChips<WorkFilter>
        label={t("common:choose.show")}
        className="mb-4"
        value={filter}
        onChange={setFilter}
        options={[
          { value: "all", label: t("studio.overview.filters.all") },
          { value: "attention", label: t("studio.overview.filters.attention") },
          { value: "upcoming", label: t("studio.overview.filters.upcoming") },
        ]}
      />
      {/* One list by date out of three reads: it is drawn once all three have answered. */}
      {loading ? (
        <Skeleton className="h-44 rounded-card" />
      ) : items.length > 0 ? (
        <ul className="divide-y-2 divide-line overflow-hidden rounded-card bg-surface">
          {items.map((item) => (
            <WorkRow key={`${item.format}:${item.id}`} item={item} />
          ))}
        </ul>
      ) : failed.length === 0 ? (
        filter === "all" ? (
          <Nothing of="works" />
        ) : (
          <EmptyState emoji="🎬" title={t("studio.overview.emptyFiltered")} />
        )
      ) : null}
      {!loading && failed.length > 0 && (
        <div className="mt-3">
          <NotRead compact query={failed} namespace="video" />
        </div>
      )}
    </section>
  );
}

function WorkRow({ item }: { item: StudioWork }) {
  const { t, i18n } = useTranslation(["video", "shorts", "live"]);
  const zone = useAccountTimeZone();
  const { icon: Icon, label } = FORMAT[item.format];
  const image = imageUrl(item.image, 104);
  const date = item.scheduledAt || item.createdAt;
  return (
    <li>
      <Row
        link={workDestination(item)}
        leading={
          <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-surface-3">
            {image ? (
              <img src={image} alt="" loading="lazy" className="size-full object-cover" />
            ) : (
              <Icon aria-hidden className="size-5 text-ink-soft" />
            )}
          </span>
        }
        title={<EmojiText text={item.title || t("video:studio.overview.untitled")} />}
        below={
          <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-bold text-ink-soft">
            {t(label)}
            <WorkStateChip item={item} />
            {date > 0 && (
              <time dateTime={new Date(date).toISOString()}>
                {formatDate(i18n.language, date, item.scheduledAt ? "dateTime" : "date", zone)}
              </time>
            )}
          </span>
        }
        leads
      />
    </li>
  );
}
