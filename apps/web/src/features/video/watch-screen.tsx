import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { common, isNotFound, toMillis, video } from "@tokuly/api";
import { audienceOf, PUBLISHED_FOR } from "@tokuly/core/audience";
import { formatDate } from "@tokuly/core/format";
import {
  blockKind,
  patchReplacedCards,
  positionAfterReplacement,
  rateVideo,
  startPosition,
  UpNextCountdown,
  videoChoice,
  type WatchSearch,
} from "@tokuly/core/video";
import { VIDEO_ANSWERS } from "@tokuly/core/video/answers";
import { BarChart3, Clock3, ListPlus, PartyPopper, Pencil, ThumbsDown } from "lucide-react";
import { type RefObject, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { AdultsRating } from "#/components/adults-rating";
import { UserFace, UserName, useHeldChannel } from "#/components/identity";
import { Heading } from "#/components/ui/block";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Notice } from "#/components/ui/notice";
import { BackRow, FloatingBack, Skeleton } from "#/components/ui/page";
import { Scroller } from "#/components/ui/scroller";
import { CommentThread } from "#/features/comments";
import { startTogether } from "#/features/create/start";
import {
  CommentAction,
  ContentActions,
  LikeAction,
  MoreAction,
  SaveAction,
  ShareAction,
} from "#/features/engagement";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useAttention } from "#/lib/use-attention";
import { useTranslation } from "#/lib/use-translation";
import { useBeingChecked } from "#/lib/withheld";
import { feedClient, playbackAgain, playlistClient, useVideo, videoClient, videoKeys } from "./api";
import { audienceNote, Description } from "./description";
import { formatCount } from "./format";
import { takeTrafficSource, usePlaybackSession } from "./playback-session";
import { type PlayerHandle, VideoPlayer } from "./player/player";
import { PlaylistQueue, usePlaylistQueue } from "./playlists/queue";
import { openSaveDialog } from "./save-target";
import { SubscribeButton } from "./subscribe-button";
import { useReplacedFile } from "./use-replaced-file";
import { imageUrl, VideoCard, VideoCardSkeleton } from "./video-card";

const { Rating, VideoStatus, TrafficSource } = video;

const THEATRE_KEY = "tokuly.player.theatre";

/** The player's position, read once a second: enough to mark the chapter that is playing. */
function useCurrentTime(player: RefObject<PlayerHandle | null>): number {
  const [time, setTime] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setTime(Math.floor(player.current?.currentTime() ?? 0)), 1000);
    return () => clearInterval(timer);
  }, [player]);
  return time;
}

/** Whether a part of the page is what the person reads: it reaches into the upper half of the window. */
function useIsRead(part: HTMLElement | null): boolean {
  const [read, setRead] = useState(false);
  useEffect(() => {
    if (!part) return;
    const observer = new IntersectionObserver(
      (entries) => setRead(entries.at(-1)?.isIntersecting ?? false),
      { rootMargin: "0px 0px -50% 0px" },
    );
    observer.observe(part);
    return () => {
      observer.disconnect();
      setRead(false);
    };
  }, [part]);
  return read;
}

/**
 * `/watch/<id>`: the player, what the video is and who made it, the things
 * to do with it (like, subscribe, save, watch together), what to watch next,
 * and its comments.
 */
export function WatchScreen({ videoId, search }: { videoId: string; search: WatchSearch }) {
  const { t, i18n } = useTranslation("video");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const player = useRef<PlayerHandle>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const query = useVideo(videoId);
  // Not theirs to see any more: what was read before it was narrowed does not stay.
  const item = isNotFound(query.error) ? undefined : query.data;
  const summary = item?.summary;
  const channel = useHeldChannel(summary?.channel);
  const [theatre, setTheatre] = useState(
    () => typeof window !== "undefined" && window.localStorage.getItem(THEATRE_KEY) === "1",
  );
  const checking = useBeingChecked(item?.studio?.assetId, Boolean(item?.studio));
  const [source] = useState(takeTrafficSource);
  const currentTime = useCurrentTime(player);
  const [comments, setComments] = useState<HTMLElement | null>(null);
  useAttention(useIsRead(comments));

  const related = useQuery({
    queryKey: videoKeys.related(videoId),
    queryFn: () => feedClient().listRelatedVideos({ videoId, limit: 20 }),
    enabled: Boolean(summary),
  });
  const queue = usePlaylistQueue(search.list, summary?.id);
  const next = queue.next ?? related.data?.videos[0];

  const title = summary?.title;
  useEffect(() => {
    if (!title) return;
    const previous = document.title;
    document.title = `${title} - Tokuly`;
    return () => {
      document.title = previous;
    };
  }, [title]);

  // The owner may replace the file while it plays: the player goes on from where it was.
  const resumeAt = useRef<number | null>(null);
  useReplacedFile(summary?.id, videoId, () => {
    resumeAt.current = player.current?.currentTime() ?? null;
  });
  const replacedAt = item?.replacedAt ? toMillis(item.replacedAt) : 0;
  useEffect(() => {
    if (replacedAt && summary) patchReplacedCards(queryClient, summary);
  }, [replacedAt, summary, queryClient]);

  const playback = usePlaybackSession({
    videoId: item?.playback ? summary?.id : undefined,
    player,
    source: search.list ? TrafficSource.PLAYLIST : source,
    onViewCount: (viewCount) =>
      queryClient.setQueryData<video.Video>(videoKeys.video(videoId), (current) =>
        current?.summary && current.summary.viewCount !== viewCount
          ? { ...current, summary: { ...current.summary, viewCount } }
          : current,
      ),
  });

  const seekTo = (seconds: number) => {
    player.current?.seek(seconds);
    void player.current?.play().catch(() => {});
    scroller.current?.scrollTo({ top: 0, behavior: "smooth" });
  };
  const changeTheatre = (value: boolean) => {
    setTheatre(value);
    window.localStorage.setItem(THEATRE_KEY, value ? "1" : "0");
  };
  const openNext = () => {
    if (!next) return;
    void navigate({
      to: "/watch/$videoId",
      params: { videoId: next.shortId || next.id },
      search: queue.next && search.list ? { list: search.list } : {},
    });
  };

  if (query.isPending) return <WatchSkeleton />;
  if (!item || !summary) {
    return (
      <div className="relative grid h-full place-items-center">
        <FloatingBack />
        <NotRead
          query={query}
          namespace="video"
          gone={
            <Link
              to="/watch"
              className="pressable sticker inline-flex h-11 items-center rounded-full bg-brand px-5 font-bold text-on-brand"
            >
              {t("watch.backToFeeds")}
            </Link>
          }
        />
      </div>
    );
  }

  const isOwner = item.viewer?.isOwner ?? false;
  const note = audienceNote(summary.visibility, item.allowLink, t);

  return (
    <Scroller
      ref={scroller}
      // What is scrolled to comes to rest under the player that sticks to the top, never behind it.
      className="pb-32 md:pb-10 portrait:max-lg:scroll-pt-[56.25vw] portrait:max-lg:[--sticky-head:56.25vw]"
      data-testid="watch-page"
    >
      <BackRow />
      {/* The side column spans both rows; whatever height it adds goes to the second row, never under the player. */}
      <div className="fills-down mx-auto grid max-w-[1500px] grid-cols-1 lg:grid-cols-[minmax(0,1fr)_23rem] lg:grid-rows-[auto_1fr] lg:gap-x-6 lg:px-6 lg:pt-4">
        <div
          className={cn(
            "portrait:max-lg:sticky portrait:max-lg:top-0 portrait:max-lg:z-20",
            theatre && "lg:col-span-2 lg:-mx-6 lg:-mt-4",
          )}
        >
          {item.playback && !checking ? (
            <VideoPlayer
              // A replaced file is a new source: the player starts again, where it was.
              key={`${summary.id}:${replacedAt}`}
              ref={player}
              source={item.playback}
              readAgain={playbackAgain(query)}
              title={summary.title}
              chapters={item.chapters}
              subtitles={item.subtitles}
              startAt={
                resumeAt.current === null
                  ? startPosition(search.t, summary)
                  : positionAfterReplacement(resumeAt.current, summary.durationSeconds)
              }
              autoPlay
              shortcuts
              theatre={theatre}
              onTheatreChange={changeTheatre}
              className={cn("lg:rounded-card", theatre && "lg:max-h-[78dvh] lg:rounded-none")}
              endScreen={
                next ? (
                  <UpNext key={next.id} next={next} onGo={openNext} onReplay={() => seekTo(0)} />
                ) : undefined
              }
              {...playback}
            />
          ) : (
            <Blocked item={item} checking={checking} />
          )}
        </div>

        <div className="min-w-0 px-4 pt-4 lg:col-start-1 lg:px-0">
          <AdultsRating on={summary.adultsOnly} />
          {isOwner && <OwnerNotice item={item} />}
          <h1
            className="text-xl leading-snug font-black break-words md:text-2xl"
            data-testid="video-title"
          >
            {summary.title}
          </h1>
          {(note || summary.adultsOnly) && (
            <p className="mt-1.5 flex flex-wrap items-center gap-2 text-sm font-bold text-ink-soft">
              {summary.adultsOnly && (
                <span className="rounded-md bg-danger px-1.5 text-xs leading-5 font-black text-white">
                  18+
                </span>
              )}
              {note}
            </p>
          )}

          {/* Two rows on a phone, one where there is room for both: the actions start at the same place for everyone. */}
          <div className="@container mt-3">
            <div className="flex flex-col gap-3 @2xl:flex-row @2xl:items-center @2xl:gap-4">
              {channel && (
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  {/* Own layout, not UserRow or UserByline: the title leads; the channel sits under it beside the subscribe button. */}
                  <UserFace channel={channel} besideName size="md" outlined />
                  <div className="min-w-0 flex-1 @2xl:flex-none">
                    <UserName channel={channel} className="font-black" />
                    <span className="block truncate text-sm text-ink-soft">
                      {t("channel.subscribers", {
                        count: Number(channel.subscriberCount),
                        formatted: formatCount(i18n.language, channel.subscriberCount),
                      })}
                    </span>
                  </div>
                  {isOwner ? (
                    <Link
                      to="/studio/videos/$videoId"
                      params={{ videoId: summary.shortId }}
                      className="pressable sticker inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-surface px-5 font-bold"
                    >
                      <Pencil className="size-4" />
                      {t("watch.edit")}
                    </Link>
                  ) : (
                    <SubscribeButton
                      channel={channel}
                      subscribed={item.viewer?.subscribed ?? false}
                      notificationLevel={item.viewer?.notificationLevel}
                      sourceVideoId={summary.id}
                      className="shrink-0"
                    />
                  )}
                </div>
              )}
              <Actions
                item={item}
                videoId={videoId}
                onParty={() =>
                  startTogether({
                    kind: "party",
                    party: {
                      video: videoChoice(summary),
                      playlistId: search.list,
                      position: () =>
                        Math.min(
                          player.current?.currentTime() ?? 0,
                          Math.max(0, summary.durationSeconds - 1),
                        ),
                    },
                  })
                }
                onComments={() =>
                  document
                    .getElementById("video-comments")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" })
                }
              />
            </div>
          </div>

          <div className="mt-4">
            <Description video={item} currentTime={currentTime} onSeek={seekTo} />
          </div>

          <div
            id="video-comments"
            ref={setComments}
            className="mt-6 scroll-mt-20 portrait:max-lg:scroll-mt-4"
          >
            <CommentThread
              key={summary.id}
              subject={{ type: common.SubjectType.VIDEO, id: summary.id }}
              subjectAuthor={channel ? ({ channel } as common.Author) : undefined}
              video={
                item.playback
                  ? { currentTime: () => player.current?.currentTime() ?? 0, seekTo }
                  : undefined
              }
              defaultChannelId={isOwner ? channel?.id : undefined}
            />
          </div>
        </div>

        <aside
          className={cn(
            "beside-lg min-w-0 px-4 pt-6 lg:col-start-2 lg:px-0 lg:pt-0",
            theatre ? "lg:row-start-2 lg:pt-4" : "lg:row-span-2 lg:row-start-1",
          )}
          aria-label={t("watch.upNext")}
        >
          {search.list && (
            <PlaylistQueue playlistId={search.list} currentId={summary.id} queue={queue} />
          )}
          <Heading className="mb-3">{t("watch.related")}</Heading>
          {notRead(related) ? (
            <NotRead
              query={related}
              namespace="video"
              loading={
                <div className="flex flex-col gap-3">
                  {[0, 1, 2, 3].map((row) => (
                    <VideoCardSkeleton key={row} layout="row" />
                  ))}
                </div>
              }
            />
          ) : related.data && related.data.videos.length > 0 ? (
            <div className="flex flex-col gap-3">
              {related.data.videos.map((entry) => (
                <VideoCard
                  key={entry.id}
                  video={entry}
                  layout="row"
                  source={TrafficSource.RELATED}
                />
              ))}
            </div>
          ) : (
            <p className="rounded-2xl bg-surface-2 px-4 py-6 text-center text-sm font-bold text-ink-soft">
              {t("watch.noRelated")}
            </p>
          )}
        </aside>
      </div>
    </Scroller>
  );
}

function WatchSkeleton() {
  return (
    <div
      className="mx-auto grid max-w-[1500px] grid-cols-1 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-x-6 lg:px-6 lg:pt-4"
      aria-busy
    >
      <div>
        <BackRow />
        <Skeleton className="aspect-video w-full rounded-none lg:rounded-card" />
        <div className="px-4 pt-4 lg:px-0">
          <Skeleton className="h-7 w-3/4" />
          <Skeleton className="mt-4 h-11 w-64" />
          <Skeleton className="mt-4 h-28" />
        </div>
      </div>
      <div className="hidden flex-col gap-3 lg:flex">
        {[0, 1, 2, 3].map((row) => (
          <VideoCardSkeleton key={row} layout="row" />
        ))}
      </div>
    </div>
  );
}

/** What stands in for the player when the video may not be played: an upload that is not ready or being checked. */
function Blocked({
  item,
  checking,
}: {
  item: video.Video;
  /** The viewer's own upload, being looked at before others may see it. */
  checking: boolean;
}) {
  const { t } = useTranslation(["video", "media"]);
  const summary = item.summary;
  const poster = imageUrl(summary?.thumbnail, 640);
  const kind = blockKind(item);
  const [title, body] = checking
    ? [t("media:check.title"), t("media:check.hidden")]
    : [t(`watch.blocked.${kind}Title`), t(`watch.blocked.${kind}Body`)];
  return (
    <div
      data-testid="video-blocked"
      className="relative grid aspect-video w-full place-items-center overflow-hidden bg-black text-center text-white lg:rounded-card"
    >
      {poster && (
        <img
          src={poster}
          alt=""
          className="absolute inset-0 size-full scale-110 object-cover opacity-40 blur-xl"
        />
      )}
      <div className="relative max-w-md p-6">
        <p className="text-4xl" aria-hidden>
          {checking || kind === "processing" ? "⏳" : "😢"}
        </p>
        <p className="mt-3 text-lg font-black">{title}</p>
        <p className="mt-1 text-sm leading-relaxed text-white/80">{body}</p>
      </div>
    </div>
  );
}

/** What only the owner is told above the title: the video is a draft, scheduled, or still on its way. */
function OwnerNotice({ item }: { item: video.Video }) {
  const { t, i18n } = useTranslation("video");
  const summary = item.summary;
  if (!summary) return null;
  const scheduled =
    summary.status === VideoStatus.SCHEDULED && summary.scheduledAt
      ? new Date(toMillis(summary.scheduledAt))
      : undefined;
  const text =
    summary.status === VideoStatus.DRAFT
      ? t("watch.owner.draft")
      : scheduled
        ? t("watch.owner.scheduled", {
            date: formatDate(i18n.language, scheduled, "dayLongTime"),
          })
        : audienceOf(PUBLISHED_FOR, summary.visibility) === "private"
          ? t("watch.owner.private")
          : "";
  if (!text) return null;
  return (
    <Notice
      tone="warn"
      icon={null}
      className="mb-3"
      data-testid="owner-notice"
      action={
        <Link
          to="/studio/videos/$videoId"
          params={{ videoId: summary.shortId }}
          className="font-black underline underline-offset-2"
        >
          {t("watch.owner.openStudio")}
        </Link>
      }
    >
      {text}
    </Notice>
  );
}

/** Like / dislike, watch later, save, watch together — and, for the owner, the way to the numbers. */
function Actions({
  item,
  videoId,
  onParty,
  onComments,
}: {
  item: video.Video;
  videoId: string;
  onParty(): void;
  /** Brings the comments below into view. */
  onComments(): void;
}) {
  const { t } = useTranslation("video");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const summary = item.summary;
  const rating = item.viewer?.rating ?? Rating.NONE;
  const key = videoKeys.video(videoId);
  const patch = (change: (current: video.Video) => video.Video) =>
    queryClient.setQueryData<video.Video>(key, (current) => (current ? change(current) : current));

  const rate = useMutation({
    // The thumb answers at once; the server's count follows.
    mutationFn: (next: video.Rating) =>
      rateVideo(queryClient, videoId, next, () =>
        videoClient().rateVideo({ videoId: summary?.id ?? videoId, rating: next }),
      ),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: videoKeys.playlistItems("LL") }),
    onError: (error) => {
      toast.error(errorMessage(error, { namespace: "video" }));
    },
  });
  const inWatchLater = item.viewer?.inWatchLater ?? false;
  const watchLater = useMutation({
    mutationFn: async (add: boolean) => {
      if (add)
        await playlistClient().addPlaylistItem({
          playlistId: "WL",
          videoId: summary?.id ?? videoId,
        });
      else
        await playlistClient().removePlaylistItem({
          playlistId: "WL",
          videoId: summary?.id ?? videoId,
        });
    },
    onMutate: (add) =>
      patch((current) => ({
        ...current,
        viewer: current.viewer && { ...current.viewer, inWatchLater: add },
      })),
    onSuccess: (_result, add) => {
      say(VIDEO_ANSWERS, add ? "save.addedWatchLater" : "save.removedWatchLater");
      void queryClient.invalidateQueries({ queryKey: videoKeys.playlists });
    },
    onError: (error, add) => {
      patch((current) => ({
        ...current,
        viewer: current.viewer && { ...current.viewer, inWatchLater: !add },
      }));
      toast.error(errorMessage(error, { namespace: "video" }));
    },
  });

  if (!summary) return null;
  const published = summary.status === VideoStatus.PUBLISHED;
  const liked = rating === Rating.LIKE;
  const disliked = rating === Rating.DISLIKE;
  const subject = { type: common.SubjectType.VIDEO, id: summary.id };
  const owner = item.viewer?.isOwner ?? false;

  return (
    <ContentActions className="flex-nowrap overflow-x-auto scrollbar-none">
      <LikeAction
        subject={subject}
        own={{
          liked,
          count: Number(summary.likeCount),
          disabled: !published,
          onChange: (next) => rate.mutate(next ? Rating.LIKE : Rating.NONE),
        }}
        data-testid="video-like"
      />
      <CommentAction subject={subject} onOpen={onComments} />
      {published && <ShareAction subject={subject} title={summary.title} />}
      <SaveAction
        subject={subject}
        entries={[
          {
            label: inWatchLater ? t("save.inWatchLater") : t("save.watchLater"),
            icon: <Clock3 />,
            onSelect: () => watchLater.mutate(!inWatchLater),
          },
          {
            label: t("save.toPlaylist"),
            icon: <ListPlus />,
            onSelect: () => openSaveDialog(summary),
          },
        ]}
      />
      <MoreAction
        subject={subject}
        title={summary.title}
        label={summary.title}
        report={published && !owner}
        actions={[
          ...(published
            ? [
                {
                  label: t("watch.dislike"),
                  icon: <ThumbsDown className={cn(disliked && "fill-current")} />,
                  onSelect: () => rate.mutate(disliked ? Rating.NONE : Rating.DISLIKE),
                },
              ]
            : []),
          ...(item.playback && published
            ? [{ label: t("party.start"), icon: <PartyPopper />, onSelect: onParty }]
            : []),
          ...(owner
            ? [
                {
                  label: t("watch.analytics"),
                  icon: <BarChart3 />,
                  onSelect: () =>
                    void navigate({
                      to: "/studio/videos/$videoId",
                      params: { videoId: summary.shortId },
                      search: { tab: "analytics" },
                    }),
                },
              ]
            : []),
        ]}
      />
    </ContentActions>
  );
}

/**
 * Over the picture once a video has ended: the next one, starting by itself unless cancelled, and
 * not while the person is busy with something else (`UpNextCountdown`), its comments included.
 */
function UpNext({
  next,
  onGo,
  onReplay,
}: {
  next: video.VideoSummary;
  onGo(): void;
  onReplay(): void;
}) {
  const { t } = useTranslation("video");
  const go = useRef(onGo);
  useEffect(() => {
    go.current = onGo;
  });
  const [countdown] = useState(() => new UpNextCountdown(() => go.current()));
  const state = useSyncExternalStore(countdown.subscribe, countdown.current, countdown.current);

  const thumbnail = imageUrl(next.thumbnail, 240);
  return (
    <div
      // On a phone the picture has room for the words and the buttons only.
      className="flex w-full max-w-sm flex-col items-center gap-3 text-center @max-lg:gap-2"
      data-testid="up-next"
    >
      <p className="text-sm font-bold text-white/80">
        {state.kind === "counting"
          ? t("watch.upNextIn", { seconds: state.seconds })
          : t("watch.upNext")}
      </p>
      {/* Drawn by hand: the next video, over the picture of the player. */}
      <button
        type="button"
        className="flex w-full items-center gap-3 rounded-2xl bg-white/10 p-2 text-left hover:bg-white/20 @max-lg:bg-transparent @max-lg:p-0 @max-lg:text-center"
        onClick={onGo}
      >
        {thumbnail && (
          <img
            src={thumbnail}
            alt=""
            className="aspect-video w-28 shrink-0 rounded-xl object-cover @max-lg:hidden"
          />
        )}
        <span className="min-w-0 flex-1">
          <span className="line-clamp-2 text-sm @max-lg:line-clamp-1 leading-snug font-black">
            {next.title}
          </span>
          {next.channel && (
            <UserName
              channel={next.channel}
              link={false}
              className="block truncate text-xs text-white/70 @max-lg:hidden"
            />
          )}
        </span>
      </button>
      <div className="flex gap-2">
        {/* Its place stays once it has been used: the other two are not under the pointer then. */}
        <button
          type="button"
          className={cn(
            "h-10 rounded-full bg-white/15 px-4 text-sm font-bold hover:bg-white/25",
            state.kind === "off" && "invisible",
          )}
          onClick={countdown.cancel}
        >
          {t("actions.cancel")}
        </button>
        <button
          type="button"
          className="h-10 rounded-full bg-white/15 px-4 text-sm font-bold hover:bg-white/25"
          onClick={onReplay}
        >
          {t("player.replay")}
        </button>
        <button
          type="button"
          className="h-10 rounded-full bg-white px-4 text-sm font-black text-[#17122b]"
          onClick={onGo}
        >
          {t("watch.playNext")}
        </button>
      </div>
    </div>
  );
}
