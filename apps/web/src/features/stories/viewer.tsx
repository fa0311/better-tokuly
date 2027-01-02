import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { type common, create, media, type moments, type notes } from "@tokuly/api";
import { messageTo, REFUSED } from "@tokuly/core/actions";
import { draftKey } from "@tokuly/core/drafts";
import { QUICK_COUNT } from "@tokuly/core/emoji";
import { latenessText } from "@tokuly/core/moments";
import {
  type DaySegment,
  daySegments,
  isUnseen,
  itemMedia,
  itemThing,
  postedAt,
  postOf,
  reactToStory,
  reelStart,
  SUBJECT_OF,
  seenMarker,
  storyReply,
} from "@tokuly/core/stories";
import { STORIES_ANSWERS } from "@tokuly/core/stories/answers";
import {
  ChevronLeft,
  ChevronRight,
  Ellipsis,
  Eye,
  Flag,
  MessageCircle,
  Pause,
  Pencil,
  SmilePlus,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  type ReactNode,
  type RefObject,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";
import { BeingChecked } from "#/components/being-checked";
import { UserLink, UserName, useHandleOf, useNameOf, useNewest } from "#/components/identity";
import { MissingPicture } from "#/components/missing-picture";
import { useShownFilm } from "#/components/shown-film";
import { Avatar } from "#/components/ui/avatar";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Menu, type MenuAction } from "#/components/ui/menu";
import { Sheet, SheetClose } from "#/components/ui/sheet";
import { Spinner } from "#/components/ui/spinner";
import { useShownPhoto, ViewerFailed } from "#/components/viewer-failed";
import { EmojiText, recordEmojiUse } from "#/features/emoji";
import { useQuickEmoji } from "#/features/emoji/quick";
import {
  EmojiPicker,
  LinkCard,
  ReportDialog,
  useBurst,
  useShareEntries,
  useShowOnMap,
} from "#/features/engagement";
import { useLinkTarget } from "#/features/engagement/link-target";
import { useFriendsById } from "#/features/map/data";
import { KeepLink } from "#/features/media/keep-link";
import { momentClient, useToday, vlogClient } from "#/features/moments/api";
import { HowToUnlock } from "#/features/moments/moment-card";
import { MomentPair } from "#/features/moments/pair";
import { VlogStamp } from "#/features/moments/vlog-stamp";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { compactAge } from "#/lib/format";
import { useVideoSource } from "#/lib/hls";
import { type HotkeyOptions, useHotkeys } from "#/lib/hotkeys";
import { loadNow } from "#/lib/load-module";
import { motionOff } from "#/lib/motion";
import { isVideo, pictureUrl } from "#/lib/picture";
import { playRefused } from "#/lib/play-refused";
import { say } from "#/lib/say";
import { useStandsOnBottom } from "#/lib/toast-room";
import { useBar } from "#/lib/under-bar";
import { useDraft } from "#/lib/use-draft";
import { useTranslation } from "#/lib/use-translation";
import { useVisitMemory, useVisitSheet } from "#/lib/visit";
import { useMe } from "#/stores/session";
import { removeStory, storyClient, storyKeys } from "./api";
import { STORY_GROUND } from "./cover";
import { HighlightEditor, HighlightPicker, playHighlight, useDeleteHighlight } from "./highlights";
import { StoryReply } from "./reply";
import { useStageGestures } from "./stage-gestures";
import {
  closeStoryViewer,
  type LeftStory,
  leaveStoryViewer,
  useStoryViewer,
  type ViewerReel,
} from "./viewer-store";
import { ViewersDialog } from "./viewers";

/** How long a photo or a card stays before the next one. */
const PHOTO_MS = 5000;
/** A longer gap between two frames was a page that stood still: nobody was watching through it. */
const LONGEST_FRAME_MS = 100;

/** What fills the stage: a photo or a video of a story, or a vlog. A thing and a moment stand on a ground. */
function stageMedia(segment: DaySegment): media.Attachment | undefined {
  if (segment.kind === "story") return itemMedia(segment.item);
  if (segment.kind === "moment") return undefined;
  const { video } = segment.vlog;
  // One whose video cannot be had is its poster, and the row goes on after it.
  const playable = Boolean(video?.hlsUrl || video?.mp4Url);
  // The file where there is one: two seconds need no stream.
  const film = video?.mp4Url ? { ...video, hlsUrl: "" } : video;
  return create(
    media.AttachmentSchema,
    playable
      ? { kind: media.AssetKind.VIDEO, video: film }
      : { kind: media.AssetKind.IMAGE, image: video?.poster },
  );
}

const VIEWER_LABELS = {
  story: { theirs: "viewer.label", mine: "viewer.mineLabel" },
  moment: { theirs: "moments:card.by", mine: "moments:card.mine" },
  vlog: { theirs: "viewer.vlogLabel", mine: "moments:vlog.detail.mineTitle" },
} as const satisfies Record<DaySegment["kind"], { theirs: string; mine: string }>;

type OpenSheet = "delete" | "report" | "highlight" | "editHighlight" | "deleteHighlight";

/**
 * What people posted, full screen (stories, いまの瞬間, 2秒Vlog): a tap on the right goes on, a tap on the left goes
 * back, holding pauses and so does an open menu, a swipe sideways moves between people and a swipe
 * down closes. Friends react to a story with an emoji or answer in words, and its owner sees who
 * watched; a moment and a vlog lead to their page, where their reactions and comments are.
 */
export function StoryViewer({
  reels,
  startReel,
  startPostId,
}: {
  reels: ViewerReel[];
  startReel: number;
  startPostId?: string;
}) {
  const newest = useNewest();
  const handleOf = useHandleOf();
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation(["stories", "moments"]);
  const me = useMe();
  const queryClient = useQueryClient();
  const { left, keep } = useVisitMemory<LeftStory>("story");
  const [position, setPosition] = useState(() => {
    const { posts } = reels[startReel]!;
    const piece = daySegments(posts).findIndex(({ key }) => key === left?.piece);
    return { reel: startReel, segment: piece < 0 ? reelStart(posts, startPostId) : piece };
  });
  // Gone on with: closed from here on, it stays closed.
  useEffect(() => keep(undefined), []);
  const [holding, setHolding] = useState(false);
  const [sheet, setSheet] = useState<OpenSheet>();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [muted, setMuted] = useState(false);
  const [hidden, setHidden] = useState(document.visibilityState !== "visible");
  /** Stories deleted while the viewer is open (its reels are a snapshot). */
  const [removed, setRemoved] = useState<ReadonlySet<string>>(new Set());
  /** The viewer's reactions made here, by story; `""` = taken back. */
  const [reacted, setReacted] = useState<Record<string, string>>({});
  /** The answer being written, to which story; the story waits for it. */
  const [reply, setReply] = useState({ storyId: "", text: "" });
  const [typing, setTyping] = useState(false);
  const video = useRef<HTMLVideoElement>(null);
  const deleteHighlight = useDeleteHighlight();
  const { fire, burst } = useBurst(["💜"]);

  const removedUsers = useStoryViewer((state) => state.removedUserIds);
  const popup = useRef<HTMLDivElement>(null);
  // On a wide screen the stage begins further down than a page. Toasts and a call that rings hang under it.
  const head = useBar<HTMLDivElement>();
  // Toasts stop above the reactions and the reply.
  const foot = useStandsOnBottom<HTMLDivElement>();
  const gone = (index: number) => removedUsers.has(reels[index]?.user?.id ?? "");
  const reel = reels[position.reel]!;
  const segments = daySegments(reel.posts).filter((segment) => !removed.has(postOf(segment).id));
  // The last of them was deleted from here: the one before it is up.
  const at = Math.min(position.segment, segments.length - 1);
  const segment = segments[at];
  const story = segment?.kind === "story" ? segment.story : undefined;
  const subject = {
    type: SUBJECT_OF[segment?.kind ?? "story"],
    id: segment ? postOf(segment).id : "",
  };
  const onMap = useShowOnMap(subject);
  const share = useShareEntries(subject, { title: story?.title });
  const mine = Boolean(me?.user && reel.user?.id === me.user.id);
  const owner = useFriendsById()[reel.user?.id ?? ""];
  const draft = useDraft(story && draftKey.passing("story", story.id));
  const written = reply.storyId === story?.id ? reply.text : undefined;
  const words = written ?? draft.text;
  // Words kept from another time hold nothing up until they are gone on with.
  const writing = typing || Boolean(written);
  const viewers = useVisitSheet<true>(`story viewers ${story?.id}`);
  const covered = sheet !== undefined || viewers.shown === true || share.isOpen;
  const stopped = holding || writing || covered || pickerOpen || menuOpen || hidden;
  const paused = stopped || !ready;

  const close = () => closeStoryViewer();
  /** To a page opened from here: back leads to this piece again. */
  const leave = () => {
    const playing = reels.map((each) => ({
      ...each,
      posts: each.posts.filter((post) => !removed.has(postOf(post).id)),
    }));
    if (segment)
      keep({
        piece: segment.key,
        playing: useStoryViewer.getState().onClose
          ? undefined
          : { reels: playing, reelIndex: position.reel },
      });
    leaveStoryViewer();
  };
  /** Where the reel before this one or after it begins; nothing where there is none. */
  const reelBeside = (delta: 1 | -1) => {
    let next = position.reel + delta;
    // Reels of people who are no longer friends are passed over.
    while (next >= 0 && next < reels.length && gone(next)) next += delta;
    const posts = reels[next]?.posts;
    return posts && { reel: next, segment: reelStart(posts) };
  };
  const goReel = (delta: 1 | -1) => {
    const there = reelBeside(delta);
    if (there) {
      setReady(false);
      setPosition(there);
    } else if (delta > 0) close();
  };
  const next = () => {
    if (at < segments.length - 1) {
      setReady(false);
      setPosition({ ...position, segment: at + 1 });
    } else goReel(1);
  };
  const previous = () => {
    if (at > 0) {
      setReady(false);
      setPosition({ ...position, segment: at - 1 });
    } else if (position.reel > 0) goReel(-1);
    else if (video.current) video.current.currentTime = 0;
  };

  // The latest state for what outlives a render.
  const live = useRef({ paused, next, previous, goReel });
  useEffect(() => {
    live.current = { paused, next, previous, goReel };
  });

  // The keyboard: arrows move, Space holds. It works wherever the focus is inside the viewer (or
  // nowhere at all), and stays out of the way of a sheet, a menu, the emoji picker and text fields.
  // Heard on the way down: the dialog keeps some keys from travelling back up.
  useEffect(() => popup.current?.focus(), []);
  const viewerKeys = {
    eventListenerOptions: { capture: true },
    enabled: !covered && !pickerOpen,
    ignoreEventWhen: (event: KeyboardEvent) => {
      const target = event.target instanceof HTMLElement ? event.target : document.body;
      const inside = target === document.body || Boolean(popup.current?.contains(target));
      // A menu that is open owns the arrows, also in the moment before the focus has moved into it.
      return !inside || document.querySelector('[role="menu"]') !== null;
    },
  } satisfies HotkeyOptions;
  useHotkeys("right", next, { ...viewerKeys, useKey: true });
  useHotkeys("left", previous, { ...viewerKeys, useKey: true });
  useHotkeys("space", () => setHolding(!holding), {
    ...viewerKeys,
    preventDefault: true,
    // On a button or a link, Space presses it.
    ignoreEventWhen: (event) =>
      viewerKeys.ignoreEventWhen(event) ||
      (event.target instanceof Element && event.target.closest("button, a") !== null),
  });

  useEffect(() => {
    const onVisibility = () => setHidden(document.visibilityState !== "visible");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // A reel that lost its last story (deleted from here) has nothing left to show.
  const empty = segments.length === 0;
  useEffect(() => {
    if (empty) live.current.goReel(1);
  }, [empty]);

  // The person on screen stopped being a friend (or blocked the viewer, or was blocked): the viewer closes.
  const reelGone = gone(position.reel);
  useEffect(() => {
    if (reelGone) closeStoryViewer();
  }, [reelGone]);

  // Watching a friend's post counts once, when it is really shown: its picture or card is up and the tab is in front.
  const [mark] = useState(() =>
    seenMarker(queryClient, { stories: storyClient, moments: momentClient, vlogs: vlogClient }),
  );
  const unseen = segment && !mine && isUnseen(segment) ? segment : undefined;
  const shown = ready && !hidden;
  const watched = useEffectEvent(() => unseen && mark(unseen, mine));
  useEffect(() => {
    if (shown && unseen?.key) watched();
  }, [unseen?.key, shown]);

  const segmentKey = segment?.key;
  const attachment = useMemo(() => segment && stageMedia(segment), [segmentKey]);
  const segmentIsVideo = attachment ? isVideo(attachment) : false;
  // Two seconds are over before the next film is there: after a vlog, the next one is loaded under it.
  const nextReel = reelBeside(1);
  const after =
    segments[at + 1] ?? (nextReel && daySegments(reels[nextReel.reel]!.posts)[nextReel.segment]);
  const waiting = segment?.kind === "vlog" && after?.kind === "vlog" ? after : undefined;

  const stage = useStageGestures({
    onTap: (across) => (across < 0.3 ? previous() : next()),
    onHold: setHolding,
    onSwipe: (direction) => {
      if (direction === "down") close();
      else goReel(direction === "left" ? 1 : -1);
    },
  });

  if (!segment) return null;
  const thing = segment.kind === "story" ? itemThing(segment.item) : undefined;
  const caption =
    segment.kind === "story"
      ? segment.item.caption
      : segment.kind === "moment"
        ? segment.moment.caption
        : segment.vlog.caption;
  const locked = segment.kind === "moment" && segment.moment.locked;
  const label = t(VIEWER_LABELS[segment.kind][mine ? "mine" : "theirs"], {
    name: nameOf({ user: reel.user }),
  });
  const myReaction = story ? (reacted[story.id] ?? story.myReaction) : "";

  const react = async (emoji: string) => {
    if (!story) return;
    const taking = myReaction === emoji;
    setReacted({ ...reacted, [story.id]: taking ? "" : emoji });
    if (!taking) fire([emoji]);
    try {
      await reactToStory(queryClient, storyClient, {
        storyId: story.id,
        emoji: taking ? "" : emoji,
        given: myReaction,
      });
    } catch (error) {
      setReacted({ ...reacted, [story.id]: myReaction });
      toast.error(errorMessage(error, { namespace: "stories" }));
    }
  };

  const sendReply = async () => {
    const text = words.trim();
    if (!text || !story || !reel.user) return;
    setReply({ storyId: story.id, text: "" });
    draft.save("");
    try {
      const { sendDirect } = await loadNow(() => import("#/features/chat"));
      const { key, values } = storyReply(story, text);
      await sendDirect(queryClient, reel.user.id, t(key, values));
      say(STORIES_ANSWERS, "viewer.replied");
    } catch (error) {
      // Back in the field, unless something else is being written by now.
      draft.save(text);
      setReply((current) => (current.text ? current : { storyId: story.id, text }));
      toast.error(errorMessage(error, { namespace: "chat" }));
    }
  };

  /** The highlight on screen was edited: it plays as it was saved. */
  const playAgain = async () => {
    if (!reel.user || !reel.highlight) return;
    try {
      await playHighlight(reel.user, reel.highlight);
    } catch (error) {
      close();
      toast.error(errorMessage(error, { namespace: "stories" }));
    }
  };

  const passOn: MenuAction[] = [
    // The map is another page: the story makes way for it, and back leads to it again.
    ...onMap.map((entry) => ({
      ...entry,
      onSelect: () => {
        leave();
        entry.onSelect();
      },
    })),
    ...share.actions,
  ];
  // A locked moment is nothing to pass on or to report yet; one's own moment and vlog are deleted on their page.
  const actions: MenuAction[] = locked
    ? []
    : mine && !story
      ? passOn
      : mine
        ? [
            ...passOn,
            ...(reel.highlight
              ? [
                  {
                    label: t("viewer.editHighlight"),
                    icon: <Pencil />,
                    onSelect: () => setSheet("editHighlight"),
                  },
                  {
                    label: t("viewer.deleteHighlight"),
                    icon: <Trash2 />,
                    danger: true,
                    onSelect: () => setSheet("deleteHighlight"),
                  },
                ]
              : [
                  {
                    label: t("viewer.addToHighlight"),
                    icon: <Sparkles />,
                    onSelect: () => setSheet("highlight"),
                  },
                ]),
            {
              label: t("viewer.delete"),
              icon: <Trash2 />,
              danger: true,
              onSelect: () => setSheet("delete"),
            },
          ]
        : [
            ...passOn,
            {
              label: t("viewer.report"),
              icon: <Flag />,
              danger: true,
              onSelect: () => setSheet("report"),
            },
          ];

  return (
    // Back and Escape close it, and so does dragging it down: the stage by its own handler, the
    // rest as a sheet.
    <Sheet
      open
      onOpenChange={(open) => !open && close()}
      fullScreen
      title={label}
      data-testid="story-viewer"
      data-paused={String(holding)}
      className="flex-row items-center justify-center sm:bg-black/90"
      popupRef={popup}
      initialFocus={popup}
    >
      <button
        type="button"
        aria-label={t("viewer.previous")}
        onClick={previous}
        className="mr-3 hidden size-11 shrink-0 place-items-center rounded-full bg-white/15 hover:bg-white/25 sm:grid"
      >
        <ChevronLeft className="size-6" />
      </button>

      <div
        className={cn(
          "@container-size relative flex size-full flex-col overflow-hidden bg-black sm:aspect-[9/16] sm:h-[min(92dvh,56rem)] sm:w-auto sm:shrink-0 sm:rounded-[1.75rem] sm:border-2 sm:border-white/25",
          !stage.dragging && "transition-transform duration-200 ease-out-soft",
        )}
        // The stage goes with the finger: sideways toward the next person, down (shrinking) to close.
        style={
          stage.dragging
            ? {
                transform: `translate(${stage.offset.x}px, ${stage.offset.y}px) scale(${1 - Math.min(stage.offset.y, 300) / 1500})`,
              }
            : undefined
        }
      >
        {/* The picture, video or ground of a card, and the surface that takes taps, holds and swipes. */}
        <div
          className="absolute inset-0 touch-none select-none"
          // Its own gestures (a swipe down closes too): the sheet does not drag from here.
          data-base-ui-swipe-ignore=""
          {...stage.bind()}
          data-testid="story-stage"
        >
          {attachment ? (
            [segment, waiting].map(
              (piece) =>
                piece && (
                  <SegmentMedia
                    key={piece.key}
                    segment={piece}
                    waits={piece === waiting}
                    caption={caption}
                    mine={mine}
                    video={video}
                    plays={!stopped}
                    muted={muted}
                    onRefused={() => setMuted(true)}
                    ready={ready}
                    onReady={setReady}
                  />
                ),
            )
          ) : (
            <div className={cn("size-full", thing ? STORY_GROUND : "bg-black")} />
          )}
          {holding && (
            <span className="absolute inset-0 grid place-items-center bg-black/20">
              <span className="grid size-14 place-items-center rounded-full bg-black/55">
                <Pause className="size-6 fill-current" />
              </span>
            </span>
          )}
        </div>

        <div
          className={cn(
            "pointer-events-none relative z-10 scrim-top px-3 pt-safe pb-8 transition-opacity",
            holding && "opacity-0",
          )}
        >
          {/* Drawn by hand: a story's segments over its picture, each filling as it plays. */}
          <div
            className="flex gap-1"
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={segments.length}
            aria-valuenow={at + 1}
          >
            {segments.map((item, index) => (
              <span key={item.key} className="h-1 flex-1 overflow-hidden rounded-full bg-white/35">
                {index < at ? (
                  <span className="block h-full bg-white" />
                ) : index === at ? (
                  <RunningBar
                    film={segmentIsVideo ? video : undefined}
                    paused={paused}
                    onOver={next}
                  />
                ) : null}
              </span>
            ))}
          </div>
          <div ref={head} className="pointer-events-auto mt-2.5 flex items-center gap-2.5">
            {reel.user ? (
              <UserLink
                user={reel.user}
                onClick={leave}
                className="flex min-w-0 flex-1 items-center gap-2.5"
              >
                <Avatar user={reel.user} size="sm" />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-black">
                    {reel.highlight ? (
                      reel.highlight.title
                    ) : (
                      <UserName user={reel.user} link={false} />
                    )}
                  </span>
                  <span className="block truncate text-xs">
                    {reel.highlight ? (
                      <UserName user={reel.user} link={false} />
                    ) : segment.kind === "story" ? (
                      handleOf({ user: reel.user })
                    ) : (
                      <span data-testid="viewer-kind">
                        {t(`common:nav.${segment.kind === "moment" ? "moments" : "vlog"}`)}
                      </span>
                    )}{" "}
                    · {compactAge(i18n, postedAt(segment))}
                    {segment.kind === "moment" &&
                      ` · ${latenessText(i18n, segment.moment.lateSeconds)}`}
                  </span>
                </span>
              </UserLink>
            ) : (
              <span className="min-w-0 flex-1 truncate text-sm font-black">
                {t("moments:vlog.someone")}
              </span>
            )}
            {segmentIsVideo && (
              <button
                type="button"
                aria-label={muted ? t("viewer.unmute") : t("viewer.mute")}
                onClick={() => setMuted(!muted)}
                className="grid size-9 place-items-center rounded-full hover:bg-white/15"
              >
                {muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
              </button>
            )}
            {actions.length > 0 && (
              <Menu
                title={label}
                trigger={
                  <button
                    type="button"
                    aria-label={t("viewer.menu")}
                    className="grid size-9 place-items-center rounded-full hover:bg-white/15"
                  >
                    <Ellipsis className="size-5" />
                  </button>
                }
                actions={actions}
                onOpenChange={setMenuOpen}
              />
            )}
            <SheetClose
              aria-label={t("viewer.close")}
              className="grid size-9 place-items-center rounded-full hover:bg-white/15"
            >
              <X className="size-5" />
            </SheetClose>
          </div>
        </div>

        {/* Taps beside the card are the stage's. */}
        <div className="pointer-events-none relative z-10 grid min-h-0 flex-1 grid-cols-1 place-items-center px-4">
          {thing && (
            <SegmentThing
              key={segment.key}
              url={thing}
              onReady={() => setReady(true)}
              onLeave={leave}
            />
          )}
          {segment.kind === "moment" && (
            <SegmentMoment
              key={segment.key}
              moment={segment.moment}
              mine={mine}
              ready={ready}
              onReady={setReady}
              onLeave={leave}
            />
          )}
        </div>

        <div
          className={cn(
            "pointer-events-none relative z-10 scrim-bottom px-4 pt-10 pb-safe transition-opacity",
            holding && "opacity-0",
          )}
        >
          {story?.title && (
            <p className="text-lg font-black leading-snug break-words">{story.title}</p>
          )}
          {segment.kind === "vlog" && <VlogStamp vlog={segment.vlog} />}
          <div
            className={cn(
              // Under the stamp is what the stage leaves below a film of 3:4, or what the words and the bar need:
              // the stamp stands at the film's lower edge, and the same for every clip.
              segment.kind === "vlog" &&
                "flex min-h-[calc((100cqh-100cqw*4/3)/2)] flex-col justify-between",
            )}
          >
            {segment.kind === "vlog" ? (
              <p className="mt-4 line-clamp-2 h-[2lh] text-[15px] leading-relaxed break-words">
                <EmojiText text={caption} />
              </p>
            ) : (
              caption && (
                <p className="mt-1 text-[15px] leading-relaxed break-words whitespace-pre-wrap">
                  {story ? caption : <EmojiText text={caption} />}
                </p>
              )
            )}
            <div ref={foot} className="pointer-events-auto mt-3 mb-1">
              {segment.kind !== "story" ? (
                <ToPage segment={segment} onLeave={leave} />
              ) : mine ? (
                <div className="flex min-h-11 items-center gap-2">
                  <OwnerBar story={segment.story} onOpen={() => viewers.show(true)} />
                  {attachment && (
                    <KeepLink key={segment.key} shown={attachment} said={{ from: "story", mine }} />
                  )}
                </div>
              ) : (
                <>
                  <QuickReactions
                    given={myReaction}
                    burst={burst}
                    onReact={(emoji) => void react(emoji)}
                    onPickerChange={setPickerOpen}
                  />
                  {/* A reply is a message: its room stays where the owner takes none. */}
                  <div className="mt-2.5 min-h-11">
                    {messageTo(reel.user, owner?.reach, "web") && (
                      <StoryReply
                        key={segment.story.id}
                        name={nameOf({ user: reel.user })}
                        words={words}
                        onWords={(text) => {
                          draft.save(text);
                          setReply({ storyId: segment.story.id, text });
                        }}
                        onWriting={setTyping}
                        onSend={() => void sendReply()}
                      />
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        aria-label={t("viewer.next")}
        onClick={next}
        className="ml-3 hidden size-11 shrink-0 place-items-center rounded-full bg-white/15 hover:bg-white/25 sm:grid"
      >
        <ChevronRight className="size-6" />
      </button>

      {story && viewers.shown && (
        <ViewersDialog
          storyId={story.id}
          onClose={() => viewers.show(undefined)}
          onLeave={leave}
          place={viewers.place}
        />
      )}
      {story && sheet === "highlight" && (
        <HighlightPicker storyId={story.id} onClose={() => setSheet(undefined)} />
      )}
      {sheet === "editHighlight" && reel.highlight && (
        <HighlightEditor
          highlight={reel.highlight}
          onClose={() => setSheet(undefined)}
          onSaved={playAgain}
        />
      )}
      <ConfirmDialog
        open={sheet === "deleteHighlight"}
        onOpenChange={(open) => !open && setSheet(undefined)}
        title={t("highlights.deleteTitle", { title: reel.highlight?.title ?? "" })}
        description={t("highlights.deleteBody")}
        confirmLabel={t("highlights.delete")}
        danger
        send={async () => {
          if (!reel.highlight) return;
          if (!(await deleteHighlight(reel.highlight))) return REFUSED;
          close();
        }}
      />
      <ConfirmDialog
        open={sheet === "delete"}
        onOpenChange={(open) => !open && setSheet(undefined)}
        title={t("viewer.deleteTitle")}
        description={t("viewer.deleteBody")}
        confirmLabel={t("viewer.delete")}
        danger
        send={async () => {
          if (!story) return;
          try {
            await storyClient().deleteStory({ storyId: story.id });
            removeStory(queryClient, story.id);
            setRemoved(new Set(removed).add(story.id));
            say(STORIES_ANSWERS, "viewer.deleted");
          } catch (error) {
            toast.error(errorMessage(error, { namespace: "stories" }));
            return REFUSED;
          }
        }}
      />
      {share.sheets}
      <ReportDialog
        subject={subject}
        open={sheet === "report"}
        onOpenChange={(open) => !open && setSheet(undefined)}
        label={
          story
            ? t("viewer.reportLabel", { handle: newest({ user: reel.user }).user?.handle ?? "" })
            : label
        }
      />
    </Sheet>
  );
}

interface SegmentMediaProps {
  attachment: media.Attachment;
  /** It is loaded, unseen, for when the one before it is over. */
  waits: boolean;
  mine: boolean;
  video: RefObject<HTMLVideoElement | null>;
  /** Nothing holds the viewer up. */
  plays: boolean;
  muted: boolean;
  /** The browser plays it only without its sound. */
  onRefused(): void;
  /** It can be shown. */
  ready: boolean;
  onReady(ready: boolean): void;
}

/**
 * The bar of the piece that is up, filling as it runs: a photo or a card on a clock, a video on its own time. It is
 * drawn for one piece and goes with it, so each begins from nothing.
 */
function RunningBar({
  film,
  paused,
  onOver,
}: {
  film: RefObject<HTMLVideoElement | null> | undefined;
  paused: boolean;
  onOver(): void;
}) {
  const bar = useRef<HTMLSpanElement>(null);
  /** Fills it to where the piece is now; whether that is its end. */
  const ends = useEffectEvent((clock: { ms: number }, since: number): boolean => {
    let progress = 0;
    if (film) {
      const { ended, duration, currentTime } = film.current ?? {};
      if (ended) return true;
      if (duration) progress = (currentTime ?? 0) / duration;
    } else if (motionOff()) {
      // With motion off nothing moves on by itself: a tap does.
      progress = 1;
    } else {
      if (!paused) clock.ms += Math.min(since, LONGEST_FRAME_MS);
      progress = clock.ms / PHOTO_MS;
      if (progress >= 1) return true;
    }
    if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, progress)})`;
    return false;
  });
  const over = useEffectEvent(onOver);
  useEffect(() => {
    const clock = { ms: 0 };
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      const since = now - last;
      last = now;
      if (ends(clock, since)) over();
      else frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <span
      ref={bar}
      data-testid="story-bar"
      className="block h-full origin-left bg-white"
      style={{ transform: "scaleX(0)" }}
    />
  );
}

/** One photo or video, filling the stage. It says when it can be shown, which is when its time starts. */
function SegmentMedia({
  segment,
  caption,
  ...props
}: Omit<SegmentMediaProps, "attachment"> & { segment: DaySegment; caption: string }) {
  const attachment = useMemo(() => stageMedia(segment), [segment.key]);
  if (!attachment) return null;
  const { mine, waits, ready, onReady } = props;
  return (
    <div className={cn("absolute inset-0", waits && "invisible")}>
      {isVideo(attachment) ? (
        <SegmentFilm attachment={attachment} {...props} />
      ) : (
        !waits && (
          <SegmentPhoto
            image={attachment.image}
            mine={mine}
            ready={ready}
            onReady={onReady}
            alt={caption}
            className="object-contain"
          />
        )
      )}
    </div>
  );
}

/** A photo that is on the stage. While it says that it did not come, the story waits. */
function SegmentPhoto({
  image,
  mine,
  ready,
  onReady,
  alt,
  className,
}: Pick<SegmentMediaProps, "mine" | "ready" | "onReady"> & {
  image: common.Image | undefined;
  alt: string;
  className: string;
}) {
  const { t } = useTranslation("media");
  const photo = useShownPhoto(image, mine);
  const goOn = useEffectEvent(() => onReady(true));
  useEffect(() => {
    if (photo.withheld) goOn();
  }, [photo.withheld]);
  if (photo.withheld) return <BeingChecked className="bg-black text-white/80" />;
  return (
    <>
      <img
        key={photo.tries}
        src={pictureUrl(image, 720)}
        alt={alt}
        draggable={false}
        onLoad={() => {
          photo.onShown();
          onReady(true);
        }}
        onError={() => {
          photo.onFailed();
          onReady(false);
        }}
        className={cn("size-full", className)}
        style={{ background: image?.dominantColor || undefined }}
      />
      {photo.failed ? (
        <ViewerFailed words={t("viewer.photoFailed")} read={photo.read} />
      ) : (
        !ready && <OnItsWay />
      )}
    </>
  );
}

/** A moment's other picture, small: what it did not bring is said once it is the big one. */
function SmallPhoto({ image, mine, alt }: { image: common.Image; mine: boolean; alt: string }) {
  const photo = useShownPhoto(image, mine);
  return (
    <>
      <img
        key={photo.tries}
        src={pictureUrl(image, 168)}
        alt={alt}
        onLoad={photo.onShown}
        onError={photo.onFailed}
        className="size-full object-cover"
        style={{ background: image.dominantColor || undefined }}
      />
      {(photo.failed || photo.withheld) && (
        <MissingPicture className="absolute inset-0 bg-black text-white/80" />
      )}
    </>
  );
}

/** A video on the stage (`video`), or waiting for it. While it says that it did not come, the story waits. */
function SegmentFilm({
  attachment,
  waits,
  video,
  plays,
  muted,
  onRefused,
  onReady,
}: Omit<SegmentMediaProps, "ready">) {
  const { t } = useTranslation("media");
  const info = attachment.video;
  const own = useRef<HTMLVideoElement>(null);
  const film = useShownFilm(own, useVideoSource(info));
  /** The try that can play. */
  const [loaded, setLoaded] = useState<number>();
  const ready = loaded === film.tries && !film.failed;
  const comesOn = useEffectEvent(() => {
    video.current = own.current;
    onReady(ready);
  });
  useEffect(() => {
    if (!waits) comesOn();
  }, [waits, ready, film.tries]);
  const refused = useEffectEvent(onRefused);
  // Asked to play before it can: a stream whose first picture is not at its very start is begun only then.
  useEffect(() => {
    if (waits) return;
    if (!plays) own.current?.pause();
    else
      void own.current?.play().catch((error: unknown) => {
        // Sound needs a tap on some browsers: go on silently rather than not at all.
        if (playRefused(error)) refused();
      });
  }, [waits, plays, muted, film.tries]);
  return (
    <>
      <video
        key={film.tries}
        ref={own}
        poster={pictureUrl(info?.poster, 720) || undefined}
        muted={muted}
        playsInline
        preload="auto"
        {...film.heard}
        onCanPlay={() => setLoaded(film.tries)}
        className="size-full object-contain"
      />
      {waits ? null : film.failed ? (
        <ViewerFailed words={t("viewer.filmFailed")} read={film.read} />
      ) : (
        !ready && <OnItsWay />
      )}
    </>
  );
}

const OnItsWay = () => (
  <span className="absolute inset-0 grid place-items-center">
    <Spinner className="size-8 text-white/80" />
  </span>
);

/**
 * A thing in a story: its card as this viewer may see it, "not available" included, so nothing of it
 * is in the story itself. Its time starts once the card is there, or could not be read.
 */
function SegmentThing({
  url,
  onReady,
  onLeave,
}: {
  url: string;
  onReady(): void;
  onLeave(): void;
}) {
  // Unread is quiet: `LinkCard` below draws the same read, and says when it failed.
  const { isPending } = useLinkTarget(url);
  const ready = useRef(onReady);
  useEffect(() => {
    if (!isPending) ready.current();
  }, [isPending]);
  return (
    // Only what can be opened takes a tap; on "not available" it is the stage's.
    <div className="w-80 max-w-full [&_button]:pointer-events-auto" data-testid="story-thing">
      <LinkCard url={url} onLeave={onLeave} />
    </div>
  );
}

/**
 * A moment on the stage: its two pictures, and only the small one takes a tap of its own. Locked, it
 * is the blurred stand-in with the way to unlock it.
 */
function SegmentMoment({
  moment,
  mine,
  ready,
  onReady,
  onLeave,
}: Pick<SegmentMediaProps, "mine" | "ready" | "onReady"> & {
  moment: moments.Moment;
  onLeave(): void;
}) {
  const today = useToday();
  return (
    <div
      className="w-full max-w-[min(100%,54dvh)] [&_a]:pointer-events-auto [&_button]:pointer-events-auto"
      data-testid="story-moment"
    >
      <MomentPair
        moment={moment}
        width={560}
        onShown={() => onReady(true)}
        draw={({ image, label, big }) =>
          big ? (
            <SegmentPhoto
              key={label}
              image={image}
              mine={mine}
              ready={ready}
              onReady={onReady}
              alt={label}
              className="object-cover"
            />
          ) : (
            <SmallPhoto key={label} image={image} mine={mine} alt={label} />
          )
        }
        locked={<HowToUnlock canTake={Boolean(today.data?.day)} onLeave={onLeave} />}
      />
    </div>
  );
}

/** From a moment or a vlog to its page: who reacted, what was said, and the owner's ways to delete it. */
function ToPage({
  segment,
  onLeave,
}: {
  segment: Exclude<DaySegment, { kind: "story" }>;
  onLeave(): void;
}) {
  const { t } = useTranslation("stories");
  const look =
    "flex h-11 w-full items-center gap-3 rounded-full bg-black/55 px-4 text-sm font-black hover:bg-black/75";
  if (segment.kind === "vlog")
    return (
      <Link
        to="/vlog/$vlogId"
        params={{ vlogId: segment.vlog.id }}
        onClick={onLeave}
        className={look}
        data-testid="viewer-page"
      >
        <MessageCircle className="size-5" />
        <span className="flex-1">{t("viewer.toVlog")}</span>
        <ChevronRight className="size-4 opacity-70" />
      </Link>
    );
  // Its page has nothing more to show before it is unlocked.
  if (segment.moment.locked) return <div className="h-11" />;
  return (
    <Link
      to="/moments/$momentId"
      params={{ momentId: segment.moment.id }}
      onClick={onLeave}
      className={look}
      data-testid="viewer-page"
    >
      <SmilePlus className="size-5" />
      <span className="flex-1">{t("viewer.toMoment")}</span>
      <ChevronRight className="size-4 opacity-70" />
    </Link>
  );
}

/** For the owner: how many people watched and reacted, live; a tap lists them. */
function OwnerBar({ story, onOpen }: { story: notes.Story; onOpen(): void }) {
  const { t } = useTranslation("stories");
  // The snapshot the viewer opened with is kept current by realtime events through this cache entry.
  const { data } = useQuery({
    queryKey: storyKeys.story(story.id),
    queryFn: async () => (await storyClient().getStory({ storyId: story.id })).story,
    initialData: story,
    staleTime: 30_000,
  });
  const current = data ?? story;
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full bg-black/55 px-3 text-sm font-black hover:bg-black/75"
      data-testid="story-views"
    >
      <Eye className="size-5 shrink-0" />
      {/* One line, as long as it has the room. */}
      <span className="min-w-0 flex-1 text-left leading-tight">
        {t("viewer.views", { count: current.viewCount })}
        {current.reactionCount > 0 &&
          ` · ${t("viewer.reactions", { count: current.reactionCount })}`}
      </span>
      <ChevronRight className="size-4 shrink-0 opacity-70" />
    </button>
  );
}

/**
 * The reactions one tap away, from the viewer's deck, and the whole picker.
 * The row keeps its places while the deck is read.
 */
function QuickReactions({
  given,
  burst,
  onReact,
  onPickerChange,
}: {
  /** The viewer's reaction, or `""`. */
  given: string;
  burst: ReactNode;
  onReact(emoji: string): void;
  onPickerChange(open: boolean): void;
}) {
  const { t } = useTranslation("stories");
  const quick = useQuickEmoji(given ? [given] : []);
  return (
    // biome-ignore lint/a11y/useSemanticElements: a row of emoji buttons, not a form group.
    <div
      className="relative flex items-center justify-between gap-1"
      role="group"
      aria-label={t("viewer.react")}
    >
      {quick
        ? quick.map((emoji) => (
            <button
              key={emoji}
              type="button"
              aria-label={emoji}
              aria-pressed={given === emoji}
              onClick={() => {
                recordEmojiUse([emoji]);
                onReact(emoji);
              }}
              className={cn(
                "grid size-11 place-items-center rounded-full text-2xl transition-transform active:scale-125",
                given === emoji ? "bg-white/30 ring-2 ring-white" : "bg-black/55 hover:bg-black/75",
              )}
            >
              <span aria-hidden>{emoji}</span>
            </button>
          ))
        : Array.from({ length: QUICK_COUNT }, (_, index) => (
            <span key={index} className="size-11 rounded-full bg-black/55" />
          ))}
      <EmojiPicker
        onPick={onReact}
        onOpenChange={onPickerChange}
        trigger={
          <button
            type="button"
            aria-label={t("viewer.moreReactions")}
            className="grid size-11 place-items-center rounded-full bg-black/55 hover:bg-black/75"
          >
            <SmilePlus className="size-5" />
          </button>
        }
      />
      <span className="pointer-events-none absolute top-0 left-1/2 text-2xl">{burst}</span>
    </div>
  );
}
