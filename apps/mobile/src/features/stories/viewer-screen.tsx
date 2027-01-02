import { useQueryClient } from "@tanstack/react-query";
import { type common, media, type moments, type notes } from "@tokuly/api";
import { messageTo, REFUSED } from "@tokuly/core/actions";
import { draftKey } from "@tokuly/core/drafts";
import { compactAge } from "@tokuly/core/format";
import type { Confetti } from "@tokuly/core/map";
import { latenessText, vlogReels } from "@tokuly/core/moments";
import { type FirstRead, unreadBecause } from "@tokuly/core/query";
import {
  type DayPost,
  type DaySegment,
  daySegments,
  inPlace,
  itemMedia,
  itemThing,
  postedAt,
  postOf,
  reactToStory,
  reelStart,
  removeStory,
  SUBJECT_OF,
  seenMarker,
  storyPosts,
  storyReply,
} from "@tokuly/core/stories";
import { STORIES_ANSWERS } from "@tokuly/core/stories/answers";
import { useEventListener } from "expo";
import { Image } from "expo-image";
import { router, useIsFocused } from "expo-router";
import { type VideoPlayer, VideoView } from "expo-video";
import {
  ChevronRight,
  Ellipsis,
  Eye,
  Flag,
  ImageOff,
  LockKeyhole,
  MessageCircle,
  Pause,
  Pencil,
  Share2,
  SmilePlus,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from "lucide-react-native";
import { type ReactNode, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  type HostInstance,
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ActionSheet } from "#/components/action-sheet";
import { BeingChecked } from "#/components/being-checked";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { type ConfirmOptions, confirm } from "#/components/confirm";
import {
  profileHref,
  UserFace,
  UserName,
  useHandleOf,
  useIdentity,
  useNameOf,
  useNewest,
} from "#/components/identity";
import { KeyboardAvoidingView } from "#/components/keyboard";
import { Gone, NotRead, Page, Spinner } from "#/components/page";
import { SafeAreaView } from "#/components/safe-area";
import { goBack, ScreenHeader } from "#/components/screen-header";
import { SCRIM_FADE, Scrim } from "#/components/scrim";
import { LEAST_ROOM } from "#/components/scroll-view";
import { useShownFilm } from "#/components/shown-film";
import { DarkStage } from "#/components/stage";
import { StandsOnTop, useKeepsFoot } from "#/components/stands-on-top";
import { SystemBars } from "#/components/system-bars";
import { toast } from "#/components/toast";
import { useShownPhoto, ViewerFailed, ViewerWaiting } from "#/components/viewer-failed";
import { replyInChat } from "#/features/chat/reply";
import { recordEmojiUse } from "#/features/emoji/data";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { EmojiPicker } from "#/features/emoji/picker";
import { QuickReactions } from "#/features/emoji/quick-reactions";
import { Burst, reactionBurst } from "#/features/engagement/burst";
import { LinkCard, useLinkCard } from "#/features/engagement/link-card";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { useShareSheet } from "#/features/engagement/share-sheet";
import { useShowOnMap } from "#/features/engagement/show-on-map";
import { useFriendsById } from "#/features/map/data";
import { ViewerActions } from "#/features/media/viewer-actions";
import { momentClient, useMomentToday } from "#/features/moments/data";
import {
  useFriendVlogs,
  useGroupVlogs,
  useMyVlogs,
  vlogClient,
  vlogSource,
} from "#/features/moments/vlog/data";
import type { VlogList } from "#/features/moments/vlog/play";
import { VlogStamp } from "#/features/moments/vlog/stamp";
import { openTab } from "#/features/navigation/tabs-under";
import { asAccount } from "#/features/session/as-account";
import { useDraft } from "#/features/session/drafts";
import { useMe } from "#/features/session/store";
import { useLiveliness } from "#/features/settings/preferences";
import { useAppInFront } from "#/lib/app-state";
import { mediaUrl } from "#/lib/config";
import { errorMessage, notThere } from "#/lib/errors";
import i18n from "#/lib/i18n";
import { useLayout, useUnderUprightClip } from "#/lib/layout";
import { pictureUrl } from "#/lib/picture";
import { useRenditionLimit } from "#/lib/playback";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { StoryGround } from "./cover";
import { storyClient, useArchivedStories, useHighlight, useStory, useUserStories } from "./data";
import { useDayRow } from "./day";
import { goneMark, useGoneSince } from "./gone";
import { HighlightPickerSheet, useDeleteHighlight } from "./highlights";
import { STORY_EMOJI } from "./reactions";
import { StoryReply } from "./reply";
import { useStageSwipe } from "./stage-swipe";
import { ViewersSheet } from "./viewers-sheet";

/** How long a photo or a card stays before the next one. */
const PHOTO_MS = 5000;
const TICK_MS = 50;
/**
 * A control over the picture. It carries a background on purpose: the gesture library hands a
 * touch on a view without one to the gestures of the views beneath it, so a bare icon here
 * would open its sheet and turn the page (or close the viewer) with the same tap.
 */
const CONTROL = "rounded-full bg-black/55 p-2";
/** The one way on under a piece, as wide as there is room: who watched a story, the page of a moment or a vlog. */
const BAR = "min-h-11 shrink grow flex-row items-center gap-3 rounded-full bg-black/55 px-4";

interface Reel {
  user?: common.UserSummary;
  posts: DayPost[];
  /** Set when the reel is a highlight: its title is shown, and its owner can edit it from here. */
  highlight?: notes.Highlight;
}

// A vlog whose video cannot be had is its poster, and the row goes on after it.
const isVideo = (segment: DaySegment) =>
  (segment.kind === "vlog" && Boolean(vlogSource(segment.vlog))) ||
  (segment.kind === "story" && itemMedia(segment.item)?.kind === media.AssetKind.VIDEO);

const videoOf = (segment: DaySegment): media.VideoInfo | undefined =>
  segment.kind === "vlog"
    ? segment.vlog.video
    : segment.kind === "story"
      ? itemMedia(segment.item)?.video
      : undefined;

function videoSource(segment: DaySegment): string | undefined {
  if (segment.kind === "vlog") return vlogSource(segment.vlog);
  const attachment = segment.kind === "story" ? itemMedia(segment.item) : undefined;
  const video = attachment?.video;
  return mediaUrl(video?.hlsUrl || video?.mp4Url || attachment?.url);
}

/** What it is called over its menu and where it is reported. */
const LABELS = {
  story: { theirs: "viewer.label", mine: "viewer.mineLabel" },
  moment: { theirs: "moments:card.by", mine: "moments:card.mine" },
  vlog: { theirs: "viewer.vlogLabel", mine: "moments:vlog.detail.mineTitle" },
} as const satisfies Record<DaySegment["kind"], { theirs: string; mine: string }>;

/** The big picture: of a moment the one of the back camera, or of the `front`. None of one that is locked. */
function pictureOf(segment: DaySegment, front: boolean) {
  if (segment.kind === "moment") {
    const { locked, ...moment } = segment.moment;
    const image = locked ? undefined : front ? moment.front : moment.back;
    return { image, url: pictureUrl(image, 720) };
  }
  const attachment = segment.kind === "story" ? itemMedia(segment.item) : undefined;
  const image = videoOf(segment)?.poster ?? attachment?.image;
  return { image, url: mediaUrl(image?.url || attachment?.url) };
}

const captionOf = (segment: DaySegment): string =>
  segment.kind === "story"
    ? segment.item.caption
    : segment.kind === "moment"
      ? segment.moment.caption
      : segment.vlog.caption;

/**
 * What people posted today, full screen, opened on one person's reel: the row's reels play on
 * after it (somebody who is not in the row plays only their stories). The reels are
 * taken as they were when it opened, so nothing moves under the viewer.
 */
export function StoryViewerScreen({
  userId,
  row,
  alone = false,
}: {
  userId: string;
  /** Who stood in the row it was opened from, in that order: it plays on through them. */
  row?: string;
  /** Opened from their own page: only their stories play. */
  alone?: boolean;
}) {
  // Unread is quiet: whoever is missing from it has their own stories read below, which says when that
  // failed.
  const day = useDayRow();
  const me = useMe();
  const reels = row ? inPlace(day.reels, row, me?.user?.id ?? "") : day.reels;
  const start = alone ? -1 : reels.findIndex((reel) => reel.user.id === userId);
  const waits = !alone && day.isPending;
  const single = useUserStories(userId, !waits && start < 0);
  const snapshot = useRef<{ reels: Reel[]; start: number } | null>(null);
  if (!snapshot.current) {
    if (!waits && start >= 0) snapshot.current = { reels, start };
    else if (single.data?.length)
      snapshot.current = {
        reels: [{ user: single.data[0]?.owner, posts: storyPosts(single.data) }],
        start: 0,
      };
  }
  const failed = !snapshot.current && unreadBecause(single) === "failed";
  const missing = !snapshot.current && !waits && !single.isPending && !failed;
  useEffect(() => {
    // Nothing to play any more (expired, deleted, or no longer a friend's).
    if (missing) router.back();
  }, [missing]);
  if (failed)
    return (
      <Ground>
        <View className="flex-1 justify-center px-4">
          <NotRead query={single} namespace="stories" />
        </View>
      </Ground>
    );
  if (!snapshot.current) return missing ? null : <OpeningStage />;
  return <Player reels={snapshot.current.reels} startReel={snapshot.current.start} />;
}

/**
 * One story by its ID (`/stories/<id>`, where a reaction to one's own, the feed and reports
 * point), as the server answers now. Until it plays it is a page as any other, with its way back:
 * one that is gone, or not the viewer's to see, says so there.
 */
export function LinkedStoryViewerScreen({ storyId }: { storyId: string }) {
  const { t } = useTranslation("stories");
  const query = useStory(storyId);
  const snapshot = useRef<Reel[] | null>(null);
  // Not a kept copy: whether it may be seen is the server's to say at this moment.
  if (!snapshot.current && query.isFetchedAfterMount && query.data?.items.length)
    snapshot.current = [{ user: query.data.owner, posts: storyPosts([query.data]) }];
  const failed = query.isError && !notThere(query.error);
  const missing = query.isFetchedAfterMount && !query.isFetching && !failed;
  if (snapshot.current)
    return <Player reels={snapshot.current} startReel={0} startStory={storyId} />;
  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-bg">
      <ScreenHeader fallback="/notes" backTestID="story-back">
        <Heading inLine="shrinks">{t("page.title")}</Heading>
      </ScreenHeader>
      <Page>
        {failed ? (
          <NotRead query={query} loading={null} namespace="stories" />
        ) : missing ? (
          <Gone
            error={query.error}
            namespace="stories"
            action={
              <Button testID="story-to-notes" onPress={() => openTab("notes")}>
                {t("page.toNotes")}
              </Button>
            }
          />
        ) : (
          <Opening />
        )}
      </Page>
    </SafeAreaView>
  );
}

/**
 * One of the viewer's own kept stories, opened from the archive: the stories of the list it was
 * opened from (all of them, or one day's) play on from it, newest first as the list shows them.
 */
export function ArchivedStoryViewerScreen({ storyId, date }: { storyId: string; date: string }) {
  const me = useMe();
  const archive = useArchivedStories(date);
  const snapshot = useRef<Reel[] | null>(null);
  if (!snapshot.current && archive.data && me?.user) {
    const stories = archive.data.pages
      .flatMap((page) => page.stories)
      .filter((story) => story.items.length);
    if (stories.some((story) => story.id === storyId))
      snapshot.current = [{ user: me.user, posts: storyPosts(stories) }];
  }
  const failed = !snapshot.current && unreadBecause(archive) === "failed";
  const missing = !snapshot.current && !archive.isPending && !failed;
  useEffect(() => {
    if (missing) router.back();
  }, [missing]);
  if (failed)
    return (
      <Ground>
        <View className="flex-1 justify-center px-4">
          <NotRead query={archive} namespace="stories" />
        </View>
      </Ground>
    );
  if (!snapshot.current) return missing ? null : <OpeningStage />;
  return <Player reels={snapshot.current} startReel={0} startStory={storyId} />;
}

/** A list of vlogs as it was when it was opened, on one of them or from its beginning. */
export function VlogViewerScreen({ list, vlogId }: { list: VlogList; vlogId?: string }) {
  if (list.of === "group") return <GroupVlogs id={list.conversationId} vlogId={vlogId} />;
  if (list.of === "day") return <DayVlogs date={list.date} vlogId={vlogId} />;
  return <FriendVlogs vlogId={vlogId} />;
}

function FriendVlogs({ vlogId }: { vlogId?: string }) {
  const query = useFriendVlogs();
  return <Vlogs query={query} vlogs={query.data && vlogsOf(query.data)} vlogId={vlogId} />;
}

function GroupVlogs({ id, vlogId }: { id: string; vlogId?: string }) {
  const query = useGroupVlogs(id);
  return <Vlogs query={query} vlogs={query.data && vlogsOf(query.data)} vlogId={vlogId} />;
}

function DayVlogs({ date, vlogId }: { date: string; vlogId?: string }) {
  const query = useMyVlogs(date);
  return <Vlogs query={query} vlogs={query.data} vlogId={vlogId} />;
}

const vlogsOf = ({ pages }: { pages: readonly { vlogs: moments.Vlog[] }[] }) =>
  pages.flatMap((page) => page.vlogs);

function Vlogs({
  query,
  vlogs,
  vlogId,
}: {
  query: FirstRead & { isPending: boolean };
  vlogs: moments.Vlog[] | undefined;
  vlogId: string | undefined;
}) {
  const snapshot = useRef<ReturnType<typeof vlogReels> | null>(null);
  if (!snapshot.current && vlogs?.length) snapshot.current = vlogReels(vlogs, vlogId);
  const failed = !snapshot.current && unreadBecause(query) === "failed";
  const missing = !snapshot.current && !query.isPending && !failed;
  useEffect(() => {
    if (missing) router.back();
  }, [missing]);
  if (failed)
    return (
      <Ground>
        <View className="flex-1 justify-center px-4">
          <NotRead query={query} namespace="moments" />
        </View>
      </Ground>
    );
  if (!snapshot.current) return missing ? null : <OpeningStage />;
  const { reels, start, from } = snapshot.current;
  return <Player reels={reels} startReel={start} startStory={from} />;
}

/** A highlight of a profile, played from its first story. */
export function HighlightViewerScreen({ highlightId }: { highlightId: string }) {
  const { t } = useTranslation("stories");
  const highlight = useHighlight(highlightId);
  const snapshot = useRef<{ reels: Reel[]; as: string } | null>(null);
  const onTop = useIsFocused();
  const stories = highlight.data?.stories.filter((story) => story.items.length) ?? [];
  const as = [highlight.data?.highlight?.title, ...stories.map(({ id }) => id)].join();
  const left = useRef(false);
  // Come back to from its editor, it plays as it was saved.
  if (
    stories.length &&
    (!snapshot.current || (onTop && left.current && snapshot.current.as !== as))
  )
    snapshot.current = {
      as,
      reels: [
        {
          user: stories[0]?.owner,
          posts: storyPosts(stories),
          highlight: highlight.data?.highlight,
        },
      ],
    };
  left.current = !onTop;
  const missing = !snapshot.current && !highlight.isPending;
  const failed = highlight.isLoadingError && !notThere(highlight.error);
  useEffect(() => {
    // Nothing to play (deleted, or nothing of it is the viewer's to see): say so and leave.
    if (missing && !failed) {
      say(STORIES_ANSWERS, "page.gone");
      router.back();
    }
  }, [missing, failed, t]);
  if (failed)
    return (
      <Ground>
        <View className="flex-1 justify-center px-4">
          <NotRead query={highlight} loading={null} namespace="stories" />
        </View>
      </Ground>
    );
  if (!snapshot.current) return missing ? null : <OpeningStage />;
  return (
    <Player
      key={snapshot.current.as}
      reels={snapshot.current.reels}
      startReel={0}
      startStory={stories[0]?.id}
    />
  );
}

/** It comes in a moment: what stays over the pages is already where it is while it plays. */
function Opening({ className = "flex-1" }: { className?: string }) {
  const ref = useRef<HostInstance>(null);
  const keepsFoot = useKeepsFoot(ref);
  return (
    <View ref={ref} collapsable={false} onLayout={keepsFoot} className={className}>
      <Spinner />
    </View>
  );
}

/** One opened by a link on a cold start has nothing behind it. */
const close = () => goBack("/notes");

/** The way out of the player, whether anything plays in it or not. */
function CloseButton() {
  const { t } = useTranslation("stories");
  return (
    <Pressable
      testID="story-close"
      accessibilityRole="button"
      accessibilityLabel={t("viewer.close")}
      onPress={close}
      className={CONTROL}
    >
      <X color="white" size={24} />
    </Pressable>
  );
}

/** The player's own ground, from the first frame on, with its way out where it is while something plays. */
function Ground({ children, testID }: { children: ReactNode; testID?: string }) {
  return (
    <DarkStage testID={testID}>
      {children}
      <SafeAreaView className="absolute inset-x-0 top-0" pointerEvents="box-none">
        <View className="flex-row justify-end px-3 pt-5" pointerEvents="box-none">
          <CloseButton />
        </View>
      </SafeAreaView>
    </DarkStage>
  );
}

function OpeningStage() {
  return (
    <Ground testID="story-opening">
      <Opening className="flex-1 justify-center" />
    </Ground>
  );
}

function Player({
  reels,
  startReel,
  startStory,
}: {
  reels: Reel[];
  startReel: number;
  /** The post to open on, instead of the first one not yet seen (the archive, a highlight, a list of vlogs). */
  startStory?: string;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation(["stories", "moments", "media"]);
  const queryClient = useQueryClient();
  const { colors } = useTheme();
  const me = useMe();
  const { width } = useLayout();
  const { fontScale } = useWindowDimensions();
  const underClip = useUnderUprightClip();
  const [position, setPosition] = useState(() => {
    const posts = reels[startReel]?.posts ?? [];
    // One that is gone by now: as if none had been asked for.
    const there = posts.some((post) => postOf(post).id === startStory);
    return { reel: startReel, segment: reelStart(posts, there ? startStory : undefined) };
  });
  const [ready, setReady] = useState(false);
  const [holding, setHolding] = useState(false);
  /** Its photo or video is being saved or sent out. */
  const [keeping, setKeeping] = useState(false);
  const [typing, setTyping] = useState(false);
  const [sheet, setSheet] = useState<"viewers" | "menu" | "highlight" | "report" | "emoji" | null>(
    null,
  );
  const deleteHighlight = useDeleteHighlight();
  const inFront = useAppInFront();
  // A page opened from here lies over it: the story waits there, and goes on with the way back.
  const onTop = useIsFocused();
  const emojiText = useEmojiText();
  const handleOf = useHandleOf();
  const newest = useNewest();
  /** With motion off nothing moves on by itself: a tap does. */
  const still = useReducedMotion();
  const [asRead] = useState(goneMark);
  const gone = useGoneSince(asRead);
  const [muted, setMuted] = useState(false);
  const insets = useSafeAreaInsets();
  // The reactions and the answer are there: what stays over the pages hangs under the bar.
  const foot = useRef<HostInstance>(null);
  const keepsFoot = useKeepsFoot(foot);
  const [removed, setRemoved] = useState<ReadonlySet<string>>(new Set());
  /** A question is up: the story waits under it, however long its answer takes. */
  const [asking, setAsking] = useState(false);
  /** The viewer's reactions made here, by story; `""` = taken back. */
  const [reacted, setReacted] = useState<Record<string, string>>({});
  const lively = useLiveliness();
  /** What flies out of the row of reactions; `of` counts them. */
  const [burst, setBurst] = useState<{ of: number; what?: Confetti }>({ of: 0 });
  /** The answer being written, to which story; the story waits for it. */
  const [reply, setReply] = useState({ storyId: "", text: "" });
  const mark = useMemo(
    () =>
      seenMarker(queryClient, { stories: storyClient, moments: momentClient, vlogs: vlogClient }),
    [queryClient],
  );
  /** The moment whose small picture was put in the place of the big one. */
  const [swapped, setSwapped] = useState("");
  /** The film whose first picture is up: until then its poster stands over it. */
  const [drawn, setDrawn] = useState("");

  const reel = reels[position.reel]!;
  const identity = useIdentity({ user: reel.user });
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
  const share = useShareSheet(subject, { title: story?.title });
  const mine = Boolean(me?.user && reel.user?.id === me.user.id);
  const owner = useFriendsById()[reel.user?.id ?? ""];
  // Who watches while it is open is counted: the realtime events keep this copy.
  const counted = useStory(story && mine ? story.id : "").data;
  const draft = useDraft(story && draftKey.passing("story", story.id));
  const written = reply.storyId === story?.id ? reply.text : undefined;
  // Words kept from another time hold nothing up until they are gone on with.
  const words = written ?? draft.text;
  const paused =
    holding ||
    keeping ||
    typing ||
    Boolean(written) ||
    sheet !== null ||
    share.isOpen ||
    asking ||
    !inFront ||
    !onTop ||
    !ready;

  // A video plays in the one player; a photo is ready once its picture is up, a card once it is read.
  const video = segment ? isVideo(segment) : false;
  const source = segment && video ? videoSource(segment) : undefined;
  const anyVideo = useMemo(
    () => reels.some(({ posts }) => daySegments(posts).some(isVideo)),
    [reels],
  );
  const { player, ...film } = useShownFilm(source, {
    plays: false,
    // One of those that follow each other by themselves: what is under them does not come and go with each photo.
    has: anyVideo,
    muted,
    onReady: () => setReady(true),
    // The story waits while its film says that it did not come.
    onFailed: () => setReady(false),
  });

  const picture = segment && !video ? pictureOf(segment, swapped === segment.key) : undefined;
  const photo = useShownPhoto(picture?.image, mine);
  // Nothing comes of one that is being checked: the story goes on after it.
  useEffect(() => {
    if (photo.withheld) setReady(true);
  }, [photo.withheld, segment?.key]);

  const goReel = (delta: number) => {
    let next = position.reel + delta;
    // Reels of people who are no longer friends are passed over.
    while (next >= 0 && next < reels.length && gone(reels[next]?.user?.id)) next += delta;
    if (next < 0) return;
    if (next >= reels.length) return close();
    setReady(false);
    setPosition({ reel: next, segment: reelStart(reels[next]!.posts) });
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
    else if (segment && isVideo(segment)) player.currentTime = 0;
  };
  // The latest of these for what outlives a render.
  const live = useRef({ next, video: false });

  // Android puts the keyboard away with "back" and leaves the cursor in the field: the writing is
  // over then too, and the story must not wait for it.
  useEffect(() => {
    const hidden = Keyboard.addListener("keyboardDidHide", () => Keyboard.dismiss());
    return () => hidden.remove();
  }, []);

  // A reel that lost its last story (deleted from here) has nothing left to show.
  const empty = segments.length === 0;
  useEffect(() => {
    if (empty) live.current.next();
  }, [empty]);

  // The person on screen stopped being a friend. A page opened from here is left first.
  const reelGone = gone(reel.user?.id) && onTop;
  useEffect(() => {
    if (reelGone) close();
  }, [reelGone]);

  const key = segment?.key;
  useRenditionLimit(player, segment && videoOf(segment));
  live.current = { next, video };
  // Only a video on screen moves on by ending: an empty player (a photo is up) reports "ended" too.
  useEventListener(player, "playToEnd", () => {
    if (live.current.video) live.current.next();
  });

  useEffect(() => {
    if (!video) return;
    if (paused && ready) player.pause();
    else if (!paused) player.play();
  }, [video, paused, ready, player]);

  // A video that is not there has nothing to wait for: its time is over at once.
  const noVideo = video && !source;
  useEffect(() => {
    if (noVideo) live.current.next();
  }, [noVideo]);
  // A locked moment is a blurred stand-in, drawn at once.
  const locked = segment?.kind === "moment" && segment.moment.locked;
  useEffect(() => {
    if (key && locked) setReady(true);
  }, [key, locked]);

  // Watching counts once the post is really shown.
  const watched = useEffectEvent(() => segment && mark(segment, mine));
  useEffect(() => {
    if (key && ready && inFront) watched();
  }, [key, ready, inFront]);

  const { swipe, follows } = useStageSwipe((direction) => {
    if (direction === "down") close();
    else goReel(direction === "left" ? 1 : -1);
  });

  if (!segment) return null;

  const myReaction = story ? (reacted[story.id] ?? story.myReaction) : "";
  const react = async (emoji: string) => {
    if (!story) return;
    const taking = myReaction === emoji;
    setReacted({ ...reacted, [story.id]: taking ? "" : emoji });
    if (!taking) setBurst(({ of }) => ({ of: of + 1, what: reactionBurst(emoji, lively) }));
    try {
      await reactToStory(
        queryClient,
        storyClient,
        { storyId: story.id, emoji: taking ? "" : emoji, given: myReaction },
        asAccount,
      );
    } catch (error) {
      setReacted({ ...reacted, [story.id]: myReaction });
      toast.error(errorMessage(error, { namespace: "stories" }));
    }
  };
  const sendReply = async () => {
    const text = words.trim();
    if (!text || !story || !reel.user) return;
    // Said: the story goes on.
    Keyboard.dismiss();
    setReply({ storyId: story.id, text: "" });
    draft.save("");
    try {
      const { id } = reel.user;
      if (await asAccount(() => replyInChat(queryClient, id, storyReply(story, text))))
        say(STORIES_ANSWERS, "viewer.replied");
    } catch (error) {
      // Back in the field, unless something else is being written by now.
      draft.save(text);
      setReply((current) => (current.text ? current : { storyId: story.id, text }));
      toast.error(errorMessage(error, { namespace: "chat" }));
    }
  };
  /** Asks before `take` goes to the server; `true` once it was taken and the question has gone. */
  const askToTake = async (
    question: Omit<ConfirmOptions, "send" | "onConfirm" | "danger">,
    take: () => Promise<boolean>,
  ): Promise<boolean> => {
    let taken = false;
    setAsking(true);
    await confirm({
      ...question,
      danger: true,
      send: async () => {
        taken = await take();
        return taken || REFUSED;
      },
    });
    setAsking(false);
    return taken;
  };
  const deleteStory = async (storyId: string) => {
    try {
      return Boolean(await asAccount(() => storyClient().deleteStory({ storyId })));
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "stories" }));
      return false;
    }
  };

  const tap = Gesture.Tap()
    .withTestId("story-tap")
    .runOnJS(true)
    .maxDuration(250)
    .onEnd((event) => (event.x < width * 0.3 ? previous() : next()));
  const hold = Gesture.LongPress()
    .withTestId("story-hold")
    .runOnJS(true)
    .minDuration(220)
    .onStart(() => setHolding(true))
    .onFinalize(() => setHolding(false));
  const passOn = [
    ...onMap,
    {
      key: "share",
      label: t("common:actions.share"),
      icon: <Share2 size={20} color={colors.ink} />,
      onPress: share.open,
    },
  ];
  const profile = profileHref(identity);
  const label = t(LABELS[segment.kind][mine ? "mine" : "theirs"], {
    name: nameOf({ user: reel.user }),
  });
  const posted = postedAt(segment);
  const thing = segment.kind === "story" ? itemThing(segment.item) : undefined;
  const caption = captionOf(segment);
  const highlight = reel.highlight;
  // Held, the picture is looked at alone.
  const unseen = { opacity: holding ? 0 : 1 };
  return (
    <View className="flex-1 bg-black" testID="story-viewer">
      <SystemBars on="dark" />
      <Animated.View className="flex-1" style={follows}>
        <GestureDetector gesture={Gesture.Race(swipe, hold, tap)}>
          <View className="absolute inset-0">
            {video ? (
              <View pointerEvents="none" style={{ flex: 1 }}>
                <VideoView
                  player={player}
                  style={{ flex: 1 }}
                  contentFit="contain"
                  nativeControls={false}
                  onFirstFrameRender={() => setDrawn(segment.key)}
                />
                {drawn !== segment.key && (
                  <Image
                    testID="story-poster"
                    source={pictureUrl(videoOf(segment)?.poster, 720)}
                    style={StyleSheet.absoluteFill}
                    contentFit="contain"
                  />
                )}
              </View>
            ) : thing ? (
              <StoryGround />
            ) : locked ? (
              <LockedPicture moment={segment.moment} />
            ) : photo.withheld ? (
              <BeingChecked wide onDark />
            ) : (
              <Image
                key={photo.tries}
                testID="story-picture"
                source={picture?.url}
                placeholder={
                  picture?.image?.thumbhash ? { thumbhash: picture.image.thumbhash } : undefined
                }
                placeholderContentFit="contain"
                style={{ flex: 1 }}
                contentFit="contain"
                onLoad={() => {
                  photo.onShown();
                  setReady(true);
                }}
                onError={() => {
                  photo.onFailed();
                  setReady(false);
                }}
              />
            )}
          </View>
        </GestureDetector>
        {holding && (
          <View
            testID="story-held"
            pointerEvents="none"
            className="absolute inset-0 items-center justify-center bg-black/20"
          >
            <View className="size-14 items-center justify-center rounded-full bg-black/55">
              <Pause color="white" fill="white" size={24} />
            </View>
          </View>
        )}
        {film.failed && <ViewerFailed words={t("media:viewer.filmFailed")} read={film.read} />}
        {photo.failed && <ViewerFailed words={t("media:viewer.photoFailed")} read={photo.read} />}
        {!ready && !thing && !film.failed && !photo.failed && <ViewerWaiting key={segment.key} />}
        {segment.kind === "moment" && !locked && (
          <View pointerEvents="box-none" className="absolute inset-0 justify-center">
            <View
              pointerEvents="box-none"
              className="aspect-[3/4] max-h-full w-full self-center p-3"
            >
              <MomentInset
                moment={segment.moment}
                front={swapped !== segment.key}
                mine={mine}
                onPress={() => setSwapped(swapped === segment.key ? "" : segment.key)}
              />
            </View>
          </View>
        )}
        <SafeAreaView className="flex-1" pointerEvents="box-none">
          <KeyboardAvoidingView className="flex-1" pointerEvents="box-none">
            <View className="gap-2 px-3 pt-2" style={unseen} pointerEvents="box-none">
              <StandsOnTop className="gap-2" pointerEvents="box-none">
                <Scrim
                  from="top"
                  style={{ top: -insets.top - 8, right: -12, bottom: -SCRIM_FADE, left: -12 }}
                />
                {/* Drawn by hand: a story's segments over its picture, each filling as it plays. */}
                <View
                  className="flex-row gap-1"
                  accessible
                  accessibilityRole="progressbar"
                  accessibilityValue={{ min: 1, max: segments.length, now: at + 1 }}
                >
                  {segments.map((piece, index) => (
                    <View
                      key={piece.key}
                      className="h-1 flex-1 overflow-hidden rounded-full bg-white/30"
                    >
                      {index < at ? (
                        <View className="h-full w-full bg-white" />
                      ) : index === at ? (
                        <RunningBar
                          film={video ? player : undefined}
                          still={still}
                          paused={paused}
                          onOver={next}
                        />
                      ) : null}
                    </View>
                  ))}
                </View>
                <View className="flex-row items-center gap-2">
                  <Pressable
                    testID="story-author"
                    accessibilityRole="link"
                    accessibilityLabel={nameOf({ user: reel.user })}
                    disabled={!profile}
                    onPress={() => profile && router.push(profile)}
                    className="min-h-11 min-w-0 flex-1 flex-row items-center gap-2"
                  >
                    <UserFace link={false} user={reel.user} size="sm" />
                    <View className="min-w-0 flex-1">
                      {!reel.user ? (
                        <Text className="text-sm font-black text-white" numberOfLines={1}>
                          {t("moments:vlog.someone")}
                        </Text>
                      ) : reel.highlight ? (
                        <Text
                          testID="story-highlight-title"
                          className="text-sm font-black text-white"
                          numberOfLines={1}
                        >
                          {reel.highlight.title}
                        </Text>
                      ) : (
                        <UserName
                          link={false}
                          user={reel.user}
                          size="sm"
                          className="font-black text-white"
                        />
                      )}
                      <Text
                        testID={segment.kind === "story" ? undefined : "viewer-kind"}
                        className="text-xs text-white"
                        numberOfLines={1}
                      >
                        {[
                          reel.highlight
                            ? nameOf({ user: reel.user })
                            : segment.kind === "story"
                              ? handleOf({ user: reel.user })
                              : t(
                                  segment.kind === "moment"
                                    ? "common:nav.moments"
                                    : "common:nav.vlog",
                                ),
                          posted > 0 && compactAge(i18n, posted),
                          segment.kind === "moment" &&
                            latenessText(i18n, segment.moment.lateSeconds),
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </Text>
                    </View>
                  </Pressable>
                  <View className="flex-row items-center gap-1">
                    {video && (
                      <Pressable
                        testID="story-mute"
                        accessibilityRole="button"
                        accessibilityLabel={t(muted ? "viewer.unmute" : "viewer.mute")}
                        onPress={() => setMuted(!muted)}
                        className={CONTROL}
                      >
                        {muted ? (
                          <VolumeX color="white" size={22} />
                        ) : (
                          <Volume2 color="white" size={22} />
                        )}
                      </Pressable>
                    )}
                    {(mine || reel.user) && !locked && (
                      <Pressable
                        testID="story-menu"
                        accessibilityRole="button"
                        accessibilityLabel={t("viewer.menu")}
                        onPress={() => setSheet("menu")}
                        className={CONTROL}
                      >
                        <Ellipsis color="white" size={22} />
                      </Pressable>
                    )}
                    <CloseButton />
                  </View>
                </View>
              </StandsOnTop>
            </View>
            <View
              className="min-h-0 flex-1 justify-center overflow-hidden"
              pointerEvents="box-none"
            >
              {thing && (
                <SegmentThing key={segment.key} url={thing} onReady={() => setReady(true)} />
              )}
              {locked && <HowToUnlock />}
            </View>
            {/* On a low screen what stands over the reply gives way to it. */}
            <View className="shrink" style={[LEAST_ROOM, unseen]} pointerEvents="box-none">
              <Scrim from="bottom" style={{ top: -SCRIM_FADE, bottom: -insets.bottom }} />
              <View
                ref={foot}
                collapsable={false}
                onLayout={keepsFoot}
                className="shrink justify-end gap-2 overflow-hidden px-3 pb-3"
                style={LEAST_ROOM}
                pointerEvents="box-none"
              >
                {story?.title ? (
                  <Text className="text-lg font-black leading-6 text-white">{story.title}</Text>
                ) : null}
                {segment.kind === "vlog" ? (
                  <>
                    <VlogStamp vlog={segment.vlog} across={width} />
                    {/* The stamp stands at the lower edge of a film of 3:4, and at the same place for every clip:
                        under it is what the screen leaves there, or what the words and the bar need. */}
                    <View
                      className="justify-between gap-2 pt-4"
                      style={{ minHeight: underClip - insets.bottom }}
                      pointerEvents="box-none"
                    >
                      <Text
                        numberOfLines={2}
                        className="text-[15px] leading-6 text-white"
                        style={{ height: 2 * 24 * fontScale }}
                      >
                        {emojiText(caption, 18)}
                      </Text>
                      <View className="flex-row" pointerEvents="box-none">
                        <ToPage segment={segment} locked={false} />
                      </View>
                    </View>
                  </>
                ) : caption ? (
                  <Text className="text-[15px] leading-6 text-white">
                    {story ? caption : emojiText(caption, 18)}
                  </Text>
                ) : null}
                {segment.kind === "moment" ? (
                  <ToPage segment={segment} locked={locked} />
                ) : !story ? null : mine ? (
                  <View className="min-h-11 flex-row items-center gap-2" pointerEvents="box-none">
                    <Pressable
                      testID="story-viewers"
                      accessibilityRole="button"
                      onPress={() => setSheet("viewers")}
                      className={BAR}
                    >
                      <Eye color="white" size={20} />
                      <Text className="shrink grow text-sm font-black text-white">
                        {t("viewer.views", { count: (counted ?? story).viewCount })}
                        {(counted ?? story).reactionCount > 0
                          ? ` · ${t("viewer.reactions", { count: (counted ?? story).reactionCount })}`
                          : ""}
                      </Text>
                      <ChevronRight color="white" opacity={0.7} size={16} />
                    </Pressable>
                    <ViewerActions
                      shown={segment.kind === "story" ? itemMedia(segment.item) : undefined}
                      said={{ from: "story", mine }}
                      onBusy={setKeeping}
                    />
                  </View>
                ) : (
                  <>
                    {burst.what && (
                      <View
                        testID="story-burst"
                        pointerEvents="none"
                        accessibilityElementsHidden
                        importantForAccessibility="no-hide-descendants"
                        className="absolute top-6 left-1/2 z-10 size-0"
                      >
                        <Burst
                          key={burst.of}
                          what={burst.what}
                          at={{ x: 0, y: 0 }}
                          clear={Number.NEGATIVE_INFINITY}
                          onEnd={() => setBurst(({ of }) => ({ of }))}
                        />
                      </View>
                    )}
                    <QuickReactions
                      tone="dark"
                      offer={STORY_EMOJI}
                      selected={myReaction ? [myReaction] : []}
                      label={(emoji) => `${t("viewer.react")} ${emoji}`}
                      onPick={(emoji) => {
                        recordEmojiUse([emoji]);
                        void react(emoji);
                      }}
                      onMore={() => setSheet("emoji")}
                    />
                    {/* A reply is a message: its room stays where the owner takes none. */}
                    <View className="min-h-11 flex-row items-center gap-2">
                      {messageTo(reel.user, owner?.reach, "app") && (
                        <StoryReply
                          key={story.id}
                          name={nameOf({ user: reel.user })}
                          words={words}
                          onWords={(text) => {
                            draft.save(text);
                            setReply({ storyId: story.id, text });
                          }}
                          onWriting={setTyping}
                          onSend={() => void sendReply()}
                        />
                      )}
                    </View>
                  </>
                )}
              </View>
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Animated.View>
      {story && mine && (
        <ViewersSheet
          storyId={story.id}
          visible={sheet === "viewers"}
          onClose={() => setSheet(null)}
        />
      )}
      {story && !mine && (
        <EmojiPicker
          visible={sheet === "emoji"}
          once
          {...STORY_EMOJI}
          selected={myReaction ? [myReaction] : undefined}
          onPick={(emoji) => void react(emoji)}
          onClose={() => setSheet(null)}
        />
      )}
      {story && mine && (
        <HighlightPickerSheet
          storyId={story.id}
          visible={sheet === "highlight"}
          onClose={() => setSheet(null)}
        />
      )}
      <ActionSheet
        visible={sheet === "menu"}
        title={label}
        onClose={() => setSheet(null)}
        // One's own moment and vlog are deleted on their page.
        actions={
          mine && !story
            ? passOn
            : mine
              ? [
                  ...passOn,
                  ...(highlight
                    ? [
                        {
                          key: "edit-highlight",
                          label: t("viewer.editHighlight"),
                          icon: <Pencil size={20} color={colors.ink} />,
                          onPress: () =>
                            router.push({
                              pathname: "/stories/highlights/edit",
                              params: { highlightId: highlight.id },
                            }),
                        },
                        {
                          key: "delete-highlight",
                          label: t("viewer.deleteHighlight"),
                          icon: <Trash2 size={20} color={colors["word-danger"]} />,
                          destructive: true,
                          onPress: async () => {
                            const gone = await askToTake(
                              {
                                title: t("highlights.deleteTitle", { title: highlight.title }),
                                description: t("highlights.deleteBody"),
                                confirmLabel: t("highlights.delete"),
                                cancelLabel: t("highlights.cancel"),
                              },
                              () => deleteHighlight(highlight),
                            );
                            if (gone) close();
                          },
                        },
                      ]
                    : [
                        {
                          key: "add-to-highlight",
                          label: t("viewer.addToHighlight"),
                          icon: <Sparkles size={20} color={colors.ink} />,
                          onPress: () => setSheet("highlight"),
                        },
                      ]),
                  {
                    key: "delete",
                    label: t("viewer.delete"),
                    icon: <Trash2 size={20} color={colors["word-danger"]} />,
                    destructive: true,
                    onPress: async () => {
                      if (!story) return;
                      const gone = await askToTake(
                        {
                          title: t("viewer.deleteTitle"),
                          description: t("viewer.deleteBody"),
                          confirmLabel: t("viewer.delete"),
                          cancelLabel: t("create.cancel"),
                        },
                        () => deleteStory(story.id),
                      );
                      if (!gone) return;
                      setRemoved((before) => new Set(before).add(story.id));
                      removeStory(queryClient, story.id);
                      say(STORIES_ANSWERS, "viewer.deleted");
                    },
                  },
                ]
              : [
                  ...passOn,
                  {
                    key: "report",
                    label: t("viewer.report"),
                    icon: <Flag size={20} color={colors["word-danger"]} />,
                    destructive: true,
                    onPress: () => setSheet("report"),
                  },
                ]
        }
      />
      {share.sheet}
      <ReportSheet
        subject={sheet === "report" ? subject : null}
        label={
          story
            ? t("viewer.reportLabel", { handle: newest({ user: reel.user }).user?.handle ?? "" })
            : label
        }
        onClose={() => setSheet(null)}
      />
    </View>
  );
}

/**
 * The bar of the piece that is up, filling as it runs: a photo or a card on a clock, a film on its own time. It is
 * drawn for one piece and goes with it, so each begins from nothing.
 */
function RunningBar({
  film,
  still,
  paused,
  onOver,
}: {
  film: VideoPlayer | undefined;
  /** With motion off nothing moves on by itself: a tap does. */
  still: boolean;
  paused: boolean;
  /** The time of a photo or a card is over; a film says so itself. */
  onOver(): void;
}) {
  const progress = useSharedValue(0);
  /** Fills it to where the piece is now; whether that is the end of a photo or a card. */
  const ends = useEffectEvent((clock: { ms: number }): boolean => {
    if (film) {
      if (film.duration > 0) progress.value = film.currentTime / film.duration;
      return false;
    }
    if (still) {
      progress.value = 1;
      return false;
    }
    if (!paused) clock.ms += TICK_MS;
    progress.value = clock.ms / PHOTO_MS;
    return clock.ms >= PHOTO_MS;
  });
  const over = useEffectEvent(onOver);
  useEffect(() => {
    const clock = { ms: 0 };
    const timer = setInterval(() => {
      if (!ends(clock)) return;
      clearInterval(timer);
      over();
    }, TICK_MS);
    return () => clearInterval(timer);
  }, []);
  const filled = useAnimatedStyle(() => ({ width: `${Math.min(1, progress.value) * 100}%` }));
  return <Animated.View testID="story-bar" className="h-full bg-white" style={filled} />;
}

/**
 * A thing in a story: its card as this viewer may see it, "not available" included, so nothing of it
 * is in the story itself. Its time starts once the card is there, or could not be read.
 */
function SegmentThing({ url, onReady }: { url: string; onReady(): void }) {
  const card = useLinkCard(url);
  const read = card !== undefined;
  const ready = useRef(onReady);
  useEffect(() => {
    if (read) ready.current();
  }, [read]);
  // Only what can be opened takes a tap; beside it, and on "not available", it is the story's.
  const opens = card && card.status !== "unavailable";
  return (
    <View
      testID="story-thing"
      pointerEvents={opens ? "box-none" : "none"}
      className="flex-1 items-center justify-center px-4"
    >
      <LinkCard url={url} />
    </View>
  );
}

/** What stands in for a moment that is locked: the blurred picture the server gives. */
function LockedPicture({ moment: { back } }: { moment: moments.Moment }) {
  return (
    <Image
      testID="moment-blur"
      placeholder={back?.thumbhash ? { thumbhash: back.thumbhash } : undefined}
      placeholderContentFit="cover"
      style={{ flex: 1 }}
    />
  );
}

/**
 * The other picture of a moment, small, on the big one's corner as on the web: a tap puts it in its place, where what it
 * did not bring is said.
 */
function MomentInset({
  moment,
  front,
  mine,
  onPress,
}: {
  moment: moments.Moment;
  front: boolean;
  mine: boolean;
  onPress(): void;
}) {
  const { t } = useTranslation("moments");
  const image = front ? moment.front : moment.back;
  const photo = useShownPhoto(image, mine);
  return (
    <Pressable
      testID="moment-inset"
      accessibilityRole="button"
      accessibilityLabel={t("card.swap")}
      onPress={onPress}
      className="aspect-[3/4] w-24 overflow-hidden rounded-2xl border-2 border-black bg-black/55"
    >
      <Image
        key={photo.tries}
        testID="moment-inset-picture"
        source={{ uri: pictureUrl(image, 96) }}
        onLoad={photo.onShown}
        onError={photo.onFailed}
        placeholder={image?.thumbhash ? { thumbhash: image.thumbhash } : undefined}
        contentFit="cover"
        style={{ flex: 1 }}
      />
      {(photo.failed || photo.withheld) && (
        <View
          testID="moment-inset-failed"
          className="absolute inset-0 items-center justify-center bg-black"
        >
          <ImageOff size={32} color="white" />
        </View>
      )}
    </Pressable>
  );
}

/** On a locked moment: the way to unlock it, one's own. */
function HowToUnlock() {
  const { t } = useTranslation("moments");
  const canTake = Boolean(useMomentToday().data?.day);
  return (
    <View
      testID="moment-locked"
      pointerEvents="box-none"
      className="flex-1 items-center justify-center gap-3 px-6"
    >
      <LockKeyhole color="white" size={32} />
      <Text className="text-center font-black text-white">{t("locked.title")}</Text>
      {canTake ? (
        <Pressable
          testID="moment-unlock"
          accessibilityRole="button"
          onPress={() => router.push("/moments")}
          className="min-h-11 justify-center rounded-full bg-white px-5"
        >
          <Text className="font-black text-black">{t("locked.action")}</Text>
        </Pressable>
      ) : (
        <Text className="text-center text-sm font-bold text-white">{t("locked.waiting")}</Text>
      )}
    </View>
  );
}

/** From a moment or a vlog to its page: who reacted, what was said, and the owner's ways to delete it. */
function ToPage({
  segment,
  locked,
}: {
  segment: Exclude<DaySegment, { kind: "story" }>;
  /** Its page has nothing more to show before it is unlocked. */
  locked: boolean;
}) {
  const { t } = useTranslation("stories");
  if (locked) return <View className="h-11" />;
  const vlog = segment.kind === "vlog";
  return (
    <Pressable
      testID="viewer-page"
      accessibilityRole="button"
      onPress={() => {
        if (segment.kind === "vlog")
          router.push({ pathname: "/vlog/[id]", params: { id: segment.vlog.id } });
        else
          router.push({
            pathname: "/moments/friends/[momentId]",
            params: { momentId: segment.moment.id },
          });
      }}
      className={BAR}
    >
      {vlog ? <MessageCircle color="white" size={20} /> : <SmilePlus color="white" size={20} />}
      <Text className="shrink grow text-sm font-black text-white">
        {t(vlog ? "viewer.toVlog" : "viewer.toMoment")}
      </Text>
      <ChevronRight color="white" opacity={0.7} size={16} />
    </Pressable>
  );
}
