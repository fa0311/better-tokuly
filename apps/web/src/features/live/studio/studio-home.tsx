import { useInfiniteQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { live, toMillis } from "@tokuly/api";
import { audienceOf, PUBLISHED_FOR } from "@tokuly/core/audience";
import { liveQueries } from "@tokuly/core/live";
import { BarChart3, Gift, Layers, Scissors, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { AUDIENCE_ICONS } from "#/components/audience-icons";
import { Held } from "#/components/ui/held";
import { LoadMore } from "#/components/ui/load-more";
import { NewLink } from "#/components/ui/new-button";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { Nothing } from "#/features/create/nothing";
import { ChannelPicker } from "#/features/creator-studio/channel-picker";
import { useStudioChannel } from "#/features/creator-studio/channel-selection";
import { StudioPage } from "#/features/creator-studio/studio-page";
import { EmojiText } from "#/features/emoji";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { streamClient, useModeratedChannels } from "../api";
import { ClipGrid } from "../clips/clip-list";
import { Countdown, formatCount, formatMoment, StreamPicture } from "../parts";
import { NoChannel, StatusChip } from "./shared";

const { StreamStatus } = live;

function StudioLink({
  to,
  search,
  icon,
  label,
}: {
  to: string;
  search?: object;
  icon: ReactNode;
  label: string;
}) {
  return (
    <Link
      to={to}
      search={search as never}
      className="pressable sticker-sm flex h-11 shrink-0 items-center gap-2 rounded-full bg-surface px-4 text-sm font-black [&>svg]:size-4"
    >
      {icon}
      {label}
    </Link>
  );
}

/** The way to the chats of others that someone without a channel of their own keeps in order. */
function ModeratedLink() {
  const { t } = useTranslation("live");
  const { data } = useModeratedChannels();
  if (!data?.length) return null;
  return (
    <div className="mt-4 flex justify-center">
      <StudioLink
        to="/studio/live/moderation"
        icon={<ShieldCheck />}
        label={t("moderation.title")}
      />
    </div>
  );
}

/** A stream of the caller as a row of the studio: where it stands and the way into its control room. */
function StudioStreamRow({ stream }: { stream: live.StreamSummary }) {
  const { t, i18n } = useTranslation("live");
  const audience = audienceOf(PUBLISHED_FOR, stream.visibility);
  const VisibilityIcon = AUDIENCE_ICONS[audience];
  return (
    <li>
      <Link
        to="/studio/live/$streamId"
        params={{ streamId: stream.shortId }}
        className="flex items-start gap-3 rounded-2xl p-2 hover:bg-surface-2"
        data-testid="studio-stream"
      >
        <StreamPicture stream={stream} className="w-32 shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="line-clamp-2 leading-snug font-black">
            <EmojiText text={stream.title} />
          </span>
          <span className="mt-1 flex flex-wrap items-center gap-1.5">
            <StatusChip status={stream.status} />
            <span className="inline-flex h-6 items-center gap-1 rounded-full bg-surface-2 px-2.5 text-xs font-black text-ink-soft">
              <VisibilityIcon className="size-3.5" />
              {t(`audience:who.${audience}.label`)}
            </span>
          </span>
          <span className="mt-1 block text-xs font-bold text-ink-faint">
            {stream.status === StreamStatus.UPCOMING && stream.scheduledAt ? (
              <>
                {formatMoment(toMillis(stream.scheduledAt), i18n.language)}
                {" · "}
                <Countdown targetMs={toMillis(stream.scheduledAt)} />
              </>
            ) : stream.status === StreamStatus.LIVE ? (
              t("viewers", { formatted: formatCount(stream.viewerCount, i18n.language) })
            ) : stream.endedAt ? (
              formatMoment(toMillis(stream.endedAt), i18n.language)
            ) : (
              t("status.waiting")
            )}
          </span>
        </span>
      </Link>
    </li>
  );
}

function ChannelStreams({ channelId }: { channelId: string }) {
  const { t } = useTranslation("live");
  const query = useInfiniteQuery(liveQueries.channelStreams(streamClient, channelId));
  const streams = query.data?.pages.flatMap((page) => page.streams) ?? [];
  if (notRead(query))
    return (
      <NotRead
        query={query}
        namespace="live"
        loading={
          <Held>
            <div className="flex flex-col gap-3">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </div>
          </Held>
        }
      />
    );
  if (streams.length === 0) return <Nothing of="ownStreams" />;
  const open = streams.filter((stream) => stream.status !== StreamStatus.ENDED);
  const past = streams.filter((stream) => stream.status === StreamStatus.ENDED);
  return (
    <>
      {open.length > 0 && (
        <section data-testid="studio-open-streams">
          <h2 className="mb-1 text-lg font-black">{t("studio.open")}</h2>
          <ul className="flex flex-col">
            {open.map((stream) => (
              <StudioStreamRow key={stream.id} stream={stream} />
            ))}
          </ul>
        </section>
      )}
      {past.length > 0 && (
        <section className="mt-5">
          <h2 className="mb-1 text-lg font-black">{t("studio.past")}</h2>
          <ul className="flex flex-col">
            {past.map((stream) => (
              <StudioStreamRow key={stream.id} stream={stream} />
            ))}
          </ul>
        </section>
      )}
      <LoadMore query={query} />
    </>
  );
}

/** `/studio/live`: the caller's streams, the way to start one, and the tools around streaming. */
export function LiveStudioHome() {
  const { t } = useTranslation(["live", "video"]);
  const me = useMe();
  const { query, channels, channel } = useStudioChannel();
  const channelId = channel?.summary?.id;
  return (
    <StudioPage
      actions={
        channelId && (
          <NewLink to="/studio/live/$streamId" params={{ streamId: "new" }}>
            {t("studio.new")}
          </NewLink>
        )
      }
    >
      {notRead(query) ? (
        <NotRead query={query} namespace="live" />
      ) : !channelId ? (
        <>
          <NoChannel />
          <ModeratedLink />
        </>
      ) : (
        <>
          <ChannelPicker className="mb-4" channels={channels} selectedId={channelId} />
          <nav
            className="scrollbar-none -mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1"
            aria-label={t("studio.tools")}
          >
            <StudioLink
              to="/studio/analytics"
              search={{ kind: "streams" }}
              icon={<BarChart3 />}
              label={t("video:studio.analytics.title")}
            />
            <StudioLink to="/studio/live/overlays" icon={<Layers />} label={t("overlays.title")} />
            <StudioLink
              to="/studio/live/moderation"
              icon={<ShieldCheck />}
              label={t("moderation.title")}
            />
            <StudioLink to="/live/gifts" icon={<Gift />} label={t("giftHistory.title")} />
          </nav>
          <ChannelStreams key={channelId} channelId={channelId} />
          {me?.user && (
            <section className="mt-6">
              <h2 className="mb-2 flex items-center gap-2 text-lg font-black">
                <Scissors className="size-5" />
                {t("clip.mine")}
              </h2>
              <ClipGrid kind="creator" id={me.user.id} mine />
            </section>
          )}
        </>
      )}
    </StudioPage>
  );
}
