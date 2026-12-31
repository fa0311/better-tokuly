import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { common, live, toMillis } from "@tokuly/api";
import { LIVE_ANSWERS } from "@tokuly/core/live/answers";
import {
  Bell,
  BellRing,
  ChevronDown,
  LayoutDashboard,
  Scissors,
  ShieldCheck,
  Swords,
} from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { AdultsRating } from "#/components/adults-rating";
import { UserFace, UserName, UserRow, useHeldChannel, useNameOf } from "#/components/identity";
import { HashtagLink } from "#/components/named-links";
import { Avatar } from "#/components/ui/avatar";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { Coins } from "#/components/ui/coins";
import { Dialog } from "#/components/ui/dialog";
import { NotRead } from "#/components/ui/not-read";
import { OfflineInstead } from "#/components/ui/offline-line";
import { FloatingBack } from "#/components/ui/page";
import { Scroller } from "#/components/ui/scroller";
import { PaneSpinner } from "#/components/ui/spinner";
import { CommentThread } from "#/features/comments";
import { EmojiText } from "#/features/emoji";
import {
  CommentAction,
  ContentActions,
  LikeAction,
  MoreAction,
  SaveAction,
  ShareAction,
  TextLinkCard,
  useBurst,
} from "#/features/engagement";
import { type PlayerHandle, SubscribeButton } from "#/features/video";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { useMediaQuery } from "#/lib/media-query";
import { say } from "#/lib/say";
import { useHeadOfPage } from "#/lib/under-bar";
import { useNow } from "#/lib/use-now";
import { useTranslation } from "#/lib/use-translation";
import { useHideTabBar } from "#/stores/shell";
import { giftClient, liveKeys, refreshStream, streamClient, useStream } from "./api";
import { ArchiveStage, ChatReplay, canClip, useStreamWays } from "./archive";
import { ChatHeader } from "./chat/chat-header";
import { LiveChat } from "./chat/chat-panel";
import { ClipStrip } from "./clips/clip-list";
import { categoryOf, isOpenVisibility } from "./labels";
import {
  Countdown,
  formatCount,
  formatMoment,
  imageUrl,
  LiveMark,
  StreamCard,
  ViewerCount,
} from "./parts";
import { LivePlayer, type LivePlayerHandle } from "./player/live-player";
import { useLiveRoom, useWatchingReport } from "./room";

const { StreamStatus } = live;

/** `/live/<id>`: a stream with its chat, whether it is scheduled, on air or over. */
export function WatchLiveScreen({ streamId }: { streamId: string }) {
  const { t } = useTranslation("live");
  const query = useStream(streamId);
  useHideTabBar();
  if (query.isPending)
    return (
      <RoomFrame
        stage={
          <div className="aspect-video w-full bg-[#17122b] md:rounded-2xl">
            <PaneSpinner />
          </div>
        }
        bar={<div className={BAR} />}
        chat={<ChatToCome />}
      />
    );
  if (!query.data)
    return (
      <div className="grid h-full place-items-center">
        <NotRead
          query={query}
          namespace="live"
          gone={
            <Link
              to="/live"
              className="pressable sticker inline-flex h-11 items-center rounded-full bg-brand px-5 font-bold text-on-brand"
            >
              {t("notFound.action")}
            </Link>
          }
        />
      </div>
    );
  return <StreamRoom key={query.data.summary?.id} stream={query.data} />;
}

/** The bar under the picture on a phone: one height, whatever it has to say and while the stream is read. */
const BAR = "flex h-14 w-full items-center gap-2.5 border-b-2 border-line px-3 text-left md:hidden";
/** The chat beside the picture, or under it on a phone. */
const CHAT = "min-h-0 flex-1 md:w-[23rem] md:flex-none md:border-l-2 md:border-line";

/**
 * How the page of a stream is laid out, also while the stream is read, so that the chat's title has its place from
 * the first frame, and the small player of a call under it. What comes and goes is never between the two.
 */
function RoomFrame({
  stage,
  bar,
  info,
  chat,
  status,
}: {
  stage: ReactNode;
  bar: ReactNode;
  /** Wide screens: what there is to say under the picture. */
  info?: ReactNode;
  chat: ReactNode;
  /** Nothing while the stream is read. */
  status?: live.StreamStatus;
}) {
  return (
    <div
      className="flex h-full flex-col md:flex-row"
      data-testid={status === undefined ? "live-room-reading" : "live-room"}
      data-status={status}
    >
      <Scroller className="h-auto shrink-0 overflow-visible md:h-full md:min-w-0 md:flex-1 md:overflow-y-auto md:px-6 md:pt-4 md:pb-10">
        <div className="relative mx-auto max-w-5xl">
          <FloatingBack to="/live" tone="media" className="md:hidden" />
          {stage}
          {bar}
          <div className="hidden md:block">{info}</div>
        </div>
      </Scroller>
      {chat}
    </div>
  );
}

function ChatToCome() {
  const { t } = useTranslation("live");
  const head = useHeadOfPage<HTMLDivElement>();
  return (
    <section className={cn("flex flex-col bg-surface", CHAT)}>
      <div ref={head} className="shrink-0">
        <ChatHeader title={t("chat.title")} />
      </div>
    </section>
  );
}

function StreamRoom({ stream }: { stream: live.Stream }) {
  const { t } = useTranslation("live");
  const queryClient = useQueryClient();
  const summary = stream.summary;
  const streamId = summary?.id ?? "";
  const status = summary?.status ?? StreamStatus.UNSPECIFIED;
  const raid = useLiveRoom(stream);
  useWatchingReport(stream);
  const livePlayer = useRef<LivePlayerHandle>(null);
  const archivePlayer = useRef<PlayerHandle>(null);
  const [infoOpen, setInfoOpen] = useState(false);
  const phone = useMediaQuery("(max-width: 767px)");
  const offset = () => livePlayer.current?.offsetSeconds() ?? 0;
  const ways = useStreamWays(stream, offset);
  // Where the stream sent its viewers as it ended, once that is known.
  const sentTo = useStream(raid?.target ? "" : stream.raidTargetStreamId).data?.summary;
  const raided = raid?.target ?? sentTo;

  if (!summary) return null;
  // Under the picture on a wide screen; over the chat's lines on a phone, where the chat is what is under it.
  const notices = [raided && <RaidBanner key="raid" summary={raided} automatic={raid !== null} />];
  // On a phone the ways stand where the chat's field was: on air its height is the chat's, and the clip is in the ⋯.
  const foot = phone && ways && status === StreamStatus.ENDED && (
    <div className="flex min-h-[4.125rem] shrink-0 items-center border-t-2 border-line px-3 py-2">
      {ways}
    </div>
  );
  const replay = status === StreamStatus.ENDED && Boolean(stream.archiveVideoId);

  const stage =
    status === StreamStatus.LIVE && stream.playback ? (
      <LivePlayer
        ref={livePlayer}
        playback={stream.playback}
        startedAtMs={summary.startedAt ? toMillis(summary.startedAt) : Date.now()}
        lowLatency={summary.lowLatency}
        title={summary.title}
        poster={imageUrl(summary.thumbnail, 640)}
        onSessionLost={() => refreshStream(queryClient, streamId)}
      />
    ) : status === StreamStatus.ENDED ? (
      <ArchiveStage stream={stream} player={archivePlayer} />
    ) : (
      <UpcomingStage stream={stream} />
    );

  return (
    <>
      <AdultsRating on={summary.adultsOnly} />
      <RoomFrame
        status={status}
        stage={stage}
        bar={
          // Phones: one line under the picture; the rest of the height is the chat.
          // Drawn by hand: the stream's bar on a phone.
          <button
            type="button"
            onClick={() => setInfoOpen(true)}
            className={BAR}
            aria-label={t("info.open")}
          >
            {/* Own layout, not UserRow or UserByline: the stream leads; the channel's face is the button over it that opens its info. */}
            {summary.channel && <UserFace channel={summary.channel} link={false} size="sm" />}
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-black">
                <EmojiText text={summary.title} />
              </span>
              <OfflineInstead>
                <span className="flex items-center gap-2 text-xs font-bold text-ink-soft">
                  <StatusLine stream={stream} />
                </span>
              </OfflineInstead>
            </span>
            <ChevronDown className="size-5 shrink-0 text-ink-soft" />
          </button>
        }
        info={
          <>
            {!phone && notices}
            {!phone && ways && <div className="pt-2">{ways}</div>}
            <StreamInfo stream={stream} offset={offset} />
          </>
        }
        chat={
          replay ? (
            <ChatReplay
              streamId={streamId}
              player={archivePlayer}
              className={CHAT}
              notices={phone ? notices : undefined}
              foot={foot}
            />
          ) : (
            <LiveChat
              stream={stream}
              className={CHAT}
              notices={phone ? notices : undefined}
              foot={foot}
            />
          )
        }
      />
      <Dialog open={infoOpen} onOpenChange={setInfoOpen} title={t("info.title")}>
        <StreamInfo stream={stream} offset={offset} inSheet />
      </Dialog>
    </>
  );
}

/** "LIVE · 12人が視聴中", "あと 3:20", or "配信終了". */
function StatusLine({ stream }: { stream: live.Stream }) {
  const { t, i18n } = useTranslation("live");
  const summary = stream.summary;
  if (!summary) return null;
  if (summary.status === StreamStatus.LIVE)
    return (
      <>
        <LiveMark className="h-5" />
        <ViewerCount count={summary.viewerCount} className="text-xs" />
      </>
    );
  if (summary.status === StreamStatus.ENDED) return <span>{t("status.ended")}</span>;
  return summary.scheduledAt ? (
    <>
      <span>{formatMoment(toMillis(summary.scheduledAt), i18n.language)}</span>
      <Countdown targetMs={toMillis(summary.scheduledAt)} />
    </>
  ) : (
    <span>{t("status.waiting")}</span>
  );
}

/** A stream that has not started: its picture, when it starts, and "tell me when it does". */
function UpcomingStage({ stream }: { stream: live.Stream }) {
  const { t, i18n } = useTranslation("live");
  const queryClient = useQueryClient();
  const summary = stream.summary;
  const streamId = summary?.id ?? "";
  const scheduledMs = summary?.scheduledAt ? toMillis(summary.scheduledAt) : undefined;
  const poster = imageUrl(summary?.thumbnail, 640);
  const [reminder, setReminder] = useState(Boolean(stream.viewer?.reminderSet));
  const remind = useMutation({
    mutationFn: (enabled: boolean) => streamClient().setReminder({ streamId, enabled }),
    onMutate: (enabled) => setReminder(enabled),
    onSuccess: ({ enabled }) => {
      setReminder(enabled);
      say(LIVE_ANSWERS, enabled ? "upcoming.reminderOn" : "upcoming.reminderOff");
      refreshStream(queryClient, streamId);
    },
    onError: (error, enabled) => {
      setReminder(!enabled);
      toast.error(errorMessage(error, { namespace: "live" }));
    },
  });
  return (
    <div
      className="relative grid aspect-video w-full place-items-center overflow-hidden bg-[#17122b] text-white md:rounded-2xl"
      data-testid="upcoming-stage"
    >
      {poster && (
        <img src={poster} alt="" className="absolute inset-0 size-full object-cover opacity-45" />
      )}
      <div className="relative flex flex-col items-center gap-2 p-4 text-center">
        <p className="rounded-full bg-white/15 px-3 py-1 text-xs font-black tracking-wide">
          {t("upcoming.badge")}
        </p>
        {scheduledMs !== undefined ? (
          <>
            <p className="text-3xl font-black sm:text-4xl">
              <Countdown targetMs={scheduledMs} />
            </p>
            <p className="text-sm font-bold text-white/85">
              {t("upcoming.startsAt", { time: formatMoment(scheduledMs, i18n.language) })}
            </p>
          </>
        ) : (
          <p className="text-xl font-black">{t("upcoming.unscheduled")}</p>
        )}
        {stream.viewer?.isOwner ? (
          <Link
            to="/studio/live/$streamId"
            params={{ streamId: summary?.shortId ?? "" }}
            className="pressable mt-1 inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-sm font-black text-[#17122b]"
          >
            <LayoutDashboard className="size-4" />
            {t("upcoming.goToStudio")}
          </Link>
        ) : (
          <button
            type="button"
            aria-pressed={reminder}
            // Never disabled while it is sent: that would take the focus off it.
            onClick={() => remind.isPending || remind.mutate(!reminder)}
            className={cn(
              "pressable mt-1 inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-sm font-black",
              reminder ? "bg-lime text-[#17122b]" : "bg-white text-[#17122b]",
            )}
          >
            {reminder ? <BellRing className="size-4" /> : <Bell className="size-4" />}
            {t(reminder ? "upcoming.reminderSet" : "upcoming.remind")}
          </button>
        )}
      </div>
    </div>
  );
}

/** The end of a stream that sent its viewers on: where to, and a ride there. */
function RaidBanner({
  summary,
  automatic,
}: {
  summary: live.StreamSummary;
  /** The raid just happened in front of the viewer: they are taken along unless they stay. */
  automatic: boolean;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("live");
  const navigate = useNavigate();
  const [left, setLeft] = useState(automatic ? 8 : null);
  useEffect(() => {
    if (left === null) return;
    if (left <= 0) {
      void navigate({ to: "/live/$streamId", params: { streamId: summary.shortId } });
      return;
    }
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [left, navigate, summary.shortId]);
  return (
    // Drawn by hand: a raid's card, with the stream it goes to.
    <section
      className="mx-3 mt-3 rounded-2xl bg-brand-soft p-3 md:mx-0"
      aria-label={t("raid.title")}
      data-testid="raid-banner"
    >
      <p className="flex items-center gap-2 text-sm font-black text-brand-strong">
        <Swords className="size-4" />
        {t("raid.banner", { name: nameOf({ channel: summary.channel }) })}
      </p>
      <StreamCard stream={summary} layout="row" className="mt-2" />
      {left !== null && (
        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="text-sm font-bold text-ink-soft">
            {t("raid.moving", { count: left })}
          </span>
          <Button variant="ghost" size="sm" onClick={() => setLeft(null)}>
            {t("raid.stay")}
          </Button>
        </div>
      )}
    </section>
  );
}

/** The like, which also throws hearts when someone else's like arrives. */
function LiveLike({ stream }: { stream: live.Stream }) {
  const likeCount = stream.summary?.likeCount ?? 0n;
  const { fire, burst } = useBurst(["💖", "💜", "✨", "🎉"]);
  const seen = useRef(likeCount);
  useEffect(() => {
    if (likeCount > seen.current) fire();
    seen.current = likeCount;
  });
  return (
    <span className="relative inline-flex">
      <LikeAction
        subject={{ type: common.SubjectType.LIVE_STREAM, id: stream.summary?.id ?? "" }}
      />
      {burst}
    </span>
  );
}

/** Who gave the most on this stream. */
function TopSupporters({ streamId }: { streamId: string }) {
  const { t } = useTranslation("live");
  // Unread is quiet: who gave the most is an extra under the stream.
  const query = useQuery({
    queryKey: liveKeys.supporters(streamId),
    queryFn: () => giftClient().listTopSupporters({ streamId, limit: 5 }),
  });
  const supporters = query.data?.supporters ?? [];
  if (supporters.length === 0) return null;
  return (
    <section className="mt-4">
      <Heading level={4}>{t("supporters.title")}</Heading>
      <ol className="mt-2 flex flex-wrap gap-2">
        {supporters.map((supporter, index) => (
          <li
            key={supporter.user?.id ?? index}
            className="flex items-center gap-2 rounded-full bg-surface-2 py-1 pr-3 pl-1"
          >
            <Avatar user={supporter.user} size="xs" />
            <span className="max-w-28 truncate text-sm font-bold">
              <UserName user={supporter.user} link={false} />
            </span>
            <Coins amount={supporter.coins} size="sm" />
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Everything about a stream besides its picture and its chat. */
function StreamInfo({
  stream,
  offset,
  inSheet,
}: {
  stream: live.Stream;
  /** Where the live player is on the stream's timeline, for "clip this". */
  offset(): number;
  inSheet?: boolean;
}) {
  const { t, i18n } = useTranslation("live");
  const navigate = useNavigate();
  const summary = stream.summary;
  const subject = { type: common.SubjectType.LIVE_STREAM, id: summary?.id ?? "" };
  const owner = Boolean(stream.viewer?.isOwner);
  const now = useNow(30_000);
  const channel = useHeldChannel(summary?.channel);
  if (!summary) return null;
  const category = categoryOf(summary.category);
  const onAir = summary.status === StreamStatus.LIVE;
  const actions = [
    ...(owner
      ? [
          {
            label: t("info.studio"),
            icon: <LayoutDashboard />,
            onSelect: () =>
              void navigate({
                to: "/studio/live/$streamId",
                params: { streamId: summary.shortId },
              }),
          },
        ]
      : []),
    // The streamer has it in the studio.
    ...(!owner && stream.viewer?.isModerator && channel
      ? [
          {
            label: t("moderation.title"),
            icon: <ShieldCheck />,
            onSelect: () =>
              void navigate({
                to: "/studio/live/moderation",
                search: { channel: channel.id },
              }),
          },
        ]
      : []),
    // On a wide screen it is under the picture.
    ...(inSheet && canClip(stream)
      ? [
          {
            label: t("clip.make"),
            icon: <Scissors />,
            onSelect: () =>
              void navigate({
                to: "/live/clips/new",
                search: { stream: summary.shortId, at: Math.floor(offset()) },
              }),
          },
        ]
      : []),
  ];
  let meta: ReactNode = null;
  if (onAir && summary.startedAt)
    meta = t("info.startedAgo", {
      minutes: Math.max(1, Math.round((now - toMillis(summary.startedAt)) / 60_000)),
    });
  else if (summary.status === StreamStatus.ENDED && summary.endedAt)
    meta = t("info.endedAt", { time: formatMoment(toMillis(summary.endedAt), i18n.language) });
  else if (summary.scheduledAt)
    meta = t("upcoming.startsAt", {
      time: formatMoment(toMillis(summary.scheduledAt), i18n.language),
    });

  return (
    <div className={cn(!inSheet && "mt-3")}>
      <h1 className="text-xl leading-snug font-black">
        <EmojiText text={summary.title} />
      </h1>
      <div className="mt-1.5">
        <OfflineInstead>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-bold text-ink-soft min-h-6">
            {onAir && <LiveMark />}
            {onAir && <ViewerCount count={summary.viewerCount} />}
            {meta && <span>{meta}</span>}
            {summary.game ? (
              <span>🎮 {summary.game}</span>
            ) : (
              category && (
                <span>
                  {category.emoji} {t(`category.${category.key}`)}
                </span>
              )
            )}
          </div>
        </OfflineInstead>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {channel && (
          <UserRow
            channel={channel}
            className="flex-1 gap-2.5"
            hideHandle
            detail={t("info.subscribers", {
              count: Number(channel.subscriberCount),
              formatted: formatCount(channel.subscriberCount, i18n.language),
            })}
          />
        )}
        {channel && !owner && (
          <SubscribeButton
            channel={channel}
            subscribed={Boolean(stream.viewer?.subscribed)}
            size="sm"
          />
        )}
      </div>
      <ContentActions className="mt-3">
        <LiveLike stream={stream} />
        {/* On air what is said is the chat's; the button is there from the start, so that none beside it moves. */}
        {(onAir || (summary.status === StreamStatus.ENDED && summary.startedAt)) && !inSheet && (
          <CommentAction
            subject={subject}
            onOpen={() =>
              onAir
                ? document
                    .querySelector<HTMLElement>('[data-testid="live-chat"] textarea')
                    ?.focus({ preventScroll: true })
                : document
                    .getElementById("stream-comments")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" })
            }
          />
        )}
        <ShareAction subject={subject} title={summary.title} />
        <SaveAction subject={subject} />
        <MoreAction
          subject={subject}
          actions={actions}
          title={summary.title}
          label={summary.title}
          report={!owner}
        />
      </ContentActions>
      {(stream.description || stream.tags.length > 0) && (
        <div className="mt-3 rounded-2xl bg-surface-2 p-3 text-sm leading-relaxed">
          {stream.description && (
            <p className="whitespace-pre-wrap break-words">
              <EmojiText text={stream.description} />
            </p>
          )}
          <TextLinkCard text={stream.description} preview={stream.linkPreview} className="mt-2" />
          {stream.tags.length > 0 && (
            <p className="mt-1.5 flex flex-wrap gap-x-2 font-bold text-brand-strong">
              {stream.tags.map((tag) => (
                <HashtagLink key={tag} tag={tag} scope="live" />
              ))}
            </p>
          )}
        </div>
      )}
      <TopSupporters streamId={summary.id} />
      {isOpenVisibility(summary.visibility) && summary.status !== StreamStatus.UPCOMING && (
        <ClipStrip kind="stream" id={summary.id} className="mt-4" />
      )}
      {/* Live chat while on air; afterwards the recording is commented on like any video. */}
      {summary.status === StreamStatus.ENDED && summary.startedAt && !inSheet && (
        <div id="stream-comments" className="mt-6 scroll-mt-20">
          <CommentThread
            subject={subject}
            subjectAuthor={channel ? ({ channel } as common.Author) : undefined}
          />
        </div>
      )}
    </div>
  );
}
