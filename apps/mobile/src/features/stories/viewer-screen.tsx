import { useQueryClient } from "@tanstack/react-query";
import { common, media, type notes, toMillis } from "@tokuly/api";
import { messageTo } from "@tokuly/core/actions";
import { compactAge } from "@tokuly/core/format";
import {
  itemMedia,
  itemThing,
  reelStart,
  removeStory,
  STORY_REPLY_MAX,
  type StorySegment,
  storyReply,
  storySegments,
} from "@tokuly/core/stories";
import { useEvent, useEventListener } from "expo";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";
import { Ellipsis, Eye, Send, Share2, Volume2, VolumeX, X } from "lucide-react-native";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Keyboard, Pressable, Text, TextInput, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { ActionSheet } from "#/components/action-sheet";
import { confirm } from "#/components/confirm";
import { UserFace, UserName, useNameOf } from "#/components/identity";
import { KeyboardAvoidingView } from "#/components/keyboard";
import { LoadFailed, Spinner } from "#/components/page";
import { toast } from "#/components/toast";
import { replyInChat } from "#/features/chat/reply";
import { recordEmojiUse } from "#/features/emoji/data";
import { EmojiPicker } from "#/features/emoji/picker";
import { QuickReactions } from "#/features/emoji/quick-reactions";
import { LinkCard, useLinkCard } from "#/features/engagement/link-card";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { useShareSheet } from "#/features/engagement/share-sheet";
import { useShowOnMap } from "#/features/engagement/show-on-map";
import { useFriendsById } from "#/features/map/data";
import { ViewerActions } from "#/features/media/viewer-actions";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { useAppInFront } from "#/lib/app-state";
import { mediaUrl } from "#/lib/config";
import { errorMessage, notThere } from "#/lib/errors";
import i18n from "#/lib/i18n";
import { useLayout } from "#/lib/layout";
import { useRenditionLimit } from "#/lib/playback";
import { useTheme } from "#/lib/theme";
import { StoryGround } from "./cover";
import {
  storyClient,
  useArchivedStories,
  useHighlight,
  useStory,
  useStoryTray,
  useUserStories,
} from "./data";
import { HighlightPickerSheet, useDeleteHighlight } from "./highlights";
import { STORY_EMOJI, useReactToStory } from "./reactions";
import { seenMarker } from "./seen";
import { ViewersSheet } from "./viewers-sheet";

/** How long a photo or a card stays before the next one. */
const PHOTO_MS = 5000;
const TICK_MS = 50;
const SWIPE_REEL = 56;
const SWIPE_CLOSE = 90;
/**
 * A control over the picture. It carries a background on purpose: the gesture library hands a
 * touch on a view without one to the gestures of the views beneath it, so a bare icon here
 * would open its sheet and turn the page (or close the viewer) with the same tap.
 */
const CONTROL = "rounded-full bg-black/35 p-2";

interface Reel {
  user?: common.UserSummary;
  stories: notes.Story[];
  /** Set when the reel is a highlight: its title is shown, and its owner can edit it from here. */
  highlight?: notes.Highlight;
}

const isVideo = (segment: StorySegment) => itemMedia(segment.item)?.kind === media.AssetKind.VIDEO;

function videoSource(segment: StorySegment): string | undefined {
  const attachment = itemMedia(segment.item);
  const video = attachment?.video;
  return mediaUrl(video?.hlsUrl || video?.mp4Url || attachment?.url);
}

function pictureOf(segment: StorySegment): string | undefined {
  const attachment = itemMedia(segment.item);
  const image = attachment?.video?.poster ?? attachment?.image;
  return mediaUrl(image?.url || attachment?.url);
}

/**
 * Stories full screen, opened on one person's reel: the tray's reels play on
 * after it (a person's ring elsewhere plays only theirs). The reels are
 * taken as they were when it opened, so nothing moves under the viewer.
 */
export function StoryViewerScreen({ userId }: { userId: string }) {
  const tray = useStoryTray();
  const inTray = tray.data?.some((reel) => reel.user?.id === userId) ?? false;
  const single = useUserStories(userId, !tray.isPending && !inTray);
  const snapshot = useRef<{ reels: Reel[]; start: number } | null>(null);
  if (!snapshot.current) {
    if (inTray && tray.data) {
      const reels = tray.data.filter((reel) => reel.stories.some((story) => story.items.length));
      snapshot.current = {
        reels,
        start: Math.max(
          0,
          reels.findIndex((reel) => reel.user?.id === userId),
        ),
      };
    } else if (single.data?.length)
      snapshot.current = {
        reels: [{ user: single.data[0]?.owner, stories: single.data }],
        start: 0,
      };
  }
  const missing = !snapshot.current && !tray.isPending && !single.isPending;
  useEffect(() => {
    // Nothing to play any more (expired, deleted, or no longer a friend's).
    if (missing) router.back();
  }, [missing]);
  if (!snapshot.current) return missing ? null : <Spinner />;
  return <Player reels={snapshot.current.reels} startReel={snapshot.current.start} />;
}

/** Away from the viewer; one opened by a link on a cold start has nothing behind it. */
const leave = () => (router.canGoBack() ? router.back() : router.replace("/notes"));

/**
 * One story by its ID (`/stories/<id>`, where a reaction to one's own, the feed and reports
 * point), as the server answers now: one that is gone, or not the viewer's to see, is one line.
 */
export function LinkedStoryViewerScreen({ storyId }: { storyId: string }) {
  const { t } = useTranslation("stories");
  const query = useStory(storyId);
  const snapshot = useRef<Reel[] | null>(null);
  // Not a kept copy: whether it may be seen is the server's to say at this moment.
  if (!snapshot.current && query.isFetchedAfterMount && query.data?.items.length)
    snapshot.current = [{ user: query.data.owner, stories: [query.data] }];
  const failed = query.isError && !notThere(query.error);
  const missing = !snapshot.current && query.isFetchedAfterMount && !query.isFetching && !failed;
  useEffect(() => {
    if (!missing) return;
    toast(t("page.gone"));
    leave();
  }, [missing, t]);
  if (snapshot.current)
    return <Player reels={snapshot.current} startReel={0} startStory={storyId} />;
  if (failed)
    return (
      <View className="flex-1 justify-center bg-bg px-4">
        <LoadFailed error={query.error} namespace="stories" retry={() => void query.refetch()} />
      </View>
    );
  return missing ? null : <Spinner />;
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
      snapshot.current = [{ user: me.user, stories }];
  }
  const missing = !snapshot.current && !archive.isPending;
  useEffect(() => {
    if (missing) router.back();
  }, [missing]);
  if (!snapshot.current) return missing ? null : <Spinner />;
  return <Player reels={snapshot.current} startReel={0} startStory={storyId} />;
}

/** A highlight of a profile, played from its first story. */
export function HighlightViewerScreen({ highlightId }: { highlightId: string }) {
  const { t } = useTranslation("stories");
  const highlight = useHighlight(highlightId);
  const snapshot = useRef<Reel[] | null>(null);
  if (!snapshot.current && highlight.data) {
    const stories = highlight.data.stories.filter((story) => story.items.length);
    if (stories.length)
      snapshot.current = [
        { user: stories[0]?.owner, stories, highlight: highlight.data.highlight },
      ];
  }
  const missing = !snapshot.current && !highlight.isPending;
  const failed = highlight.isLoadingError && !notThere(highlight.error);
  useEffect(() => {
    // Nothing to play (deleted, or nothing of it is the viewer's to see): say so and leave.
    if (missing && !failed) {
      toast(t("page.gone"));
      router.back();
    }
  }, [missing, failed, t]);
  if (failed)
    return (
      <View className="flex-1 justify-center bg-bg px-4">
        <LoadFailed
          error={highlight.error}
          namespace="stories"
          retry={() => void highlight.refetch()}
        />
      </View>
    );
  if (!snapshot.current) return missing ? null : <Spinner />;
  return (
    <Player
      reels={snapshot.current}
      startReel={0}
      startStory={snapshot.current[0]?.stories[0]?.id}
    />
  );
}

function Player({
  reels,
  startReel,
  startStory,
}: {
  reels: Reel[];
  startReel: number;
  /** The story to open on, instead of the first one not yet seen (the archive, a highlight). */
  startStory?: string;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("stories");
  const queryClient = useQueryClient();
  const { colors } = useTheme();
  const me = useMe();
  const { width } = useLayout();
  const [position, setPosition] = useState(() => {
    const stories = reels[startReel]?.stories ?? [];
    const at = startStory
      ? storySegments(stories).findIndex((segment) => segment.story.id === startStory)
      : -1;
    return { reel: startReel, segment: at >= 0 ? at : reelStart(stories) };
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
  const [muted, setMuted] = useState(false);
  const [removed, setRemoved] = useState<ReadonlySet<string>>(new Set());
  /** The viewer's reactions made here, by story; `""` = taken back. */
  const [reacted, setReacted] = useState<Record<string, string>>({});
  /** The answer being written, to which story; the story waits for it. */
  const [reply, setReply] = useState({ storyId: "", text: "" });
  const mark = useMemo(() => seenMarker(queryClient), [queryClient]);
  const progress = useSharedValue(0);

  const reel = reels[position.reel]!;
  const segments = storySegments(reel.stories).filter((segment) => !removed.has(segment.story.id));
  const segment = segments[Math.min(position.segment, segments.length - 1)];
  const subject = { type: common.SubjectType.STORY, id: segment?.story.id ?? "" };
  const onMap = useShowOnMap(subject);
  const share = useShareSheet(subject, { title: segment?.story.title });
  const reactToStory = useReactToStory();
  const mine = Boolean(me?.user && reel.user?.id === me.user.id);
  const owner = useFriendsById()[reel.user?.id ?? ""];
  const words = reply.storyId === segment?.story.id ? reply.text : "";
  const paused =
    holding ||
    keeping ||
    typing ||
    words !== "" ||
    sheet !== null ||
    share.isOpen ||
    !inFront ||
    !ready;

  const player = useVideoPlayer(null, (created) => {
    created.loop = false;
  });
  const status = useEvent(player, "statusChange", { status: player.status });

  const close = leave;
  const goReel = (delta: number) => {
    const next = position.reel + delta;
    if (next < 0) return;
    if (next >= reels.length) return close();
    setReady(false);
    setPosition({ reel: next, segment: reelStart(reels[next]!.stories) });
  };
  const next = () => {
    if (position.segment < segments.length - 1) {
      setReady(false);
      setPosition({ ...position, segment: position.segment + 1 });
    } else goReel(1);
  };
  const previous = () => {
    if (position.segment > 0) {
      setReady(false);
      setPosition({ ...position, segment: position.segment - 1 });
    } else if (position.reel > 0) goReel(-1);
    else if (segment && isVideo(segment)) player.currentTime = 0;
  };
  // The latest of these for the timer, which outlives a render.
  const live = useRef({ next, paused, video: false });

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

  // A video loads into the one player; a photo is ready once its picture is up, a card once it is read.
  const key = segment?.key;
  const video = segment ? isVideo(segment) : false;
  const source = segment && video ? videoSource(segment) : undefined;
  useRenditionLimit(player, segment && itemMedia(segment.item)?.video);
  live.current = { next, paused, video };
  useEffect(() => {
    if (source) void player.replaceAsync({ uri: source });
    else player.pause();
  }, [source, player]);
  useEffect(() => {
    if (video && status.status === "readyToPlay") setReady(true);
  }, [video, status.status]);
  // Only a video on screen moves on by ending: an empty player (a photo is up) reports "ended" too.
  useEventListener(player, "playToEnd", () => {
    if (live.current.video) live.current.next();
  });

  useEffect(() => {
    player.muted = muted;
  }, [player, muted]);
  useEffect(() => {
    if (!video) return;
    if (paused && ready) player.pause();
    else if (!paused) player.play();
  }, [video, paused, ready, player]);

  // The bar of the piece on screen: a photo or a card runs on a clock, a video on its own time.
  useEffect(() => {
    if (!key) return;
    progress.value = 0;
    let elapsed = 0;
    const timer = setInterval(() => {
      if (video) {
        if (player.duration > 0) progress.value = player.currentTime / player.duration;
        return;
      }
      if (live.current.paused) return;
      elapsed += TICK_MS;
      progress.value = elapsed / PHOTO_MS;
      if (elapsed >= PHOTO_MS) live.current.next();
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [key, video, player, progress]);

  // Watching counts once the story is really shown.
  const story = segment?.story;
  useEffect(() => {
    if (story && ready && inFront) mark(story, mine);
  }, [story, ready, inFront, mine, mark]);

  const bar = useAnimatedStyle(() => ({ width: `${Math.min(1, progress.value) * 100}%` }));

  if (!segment || !story) return null;

  const myReaction = reacted[story.id] ?? story.myReaction;
  const react = async (emoji: string) => {
    const taking = myReaction === emoji;
    setReacted({ ...reacted, [story.id]: taking ? "" : emoji });
    try {
      await reactToStory(story.id, taking ? "" : emoji);
    } catch (error) {
      setReacted({ ...reacted, [story.id]: myReaction });
      toast.error(errorMessage(error, { namespace: "stories" }));
    }
  };
  const sendReply = async () => {
    const text = words.trim();
    if (!text || !reel.user) return;
    // Said: the story goes on.
    Keyboard.dismiss();
    setReply({ storyId: "", text: "" });
    try {
      const { id } = reel.user;
      await asAccount(() => replyInChat(queryClient, id, storyReply(story, text)));
      toast(t("viewer.replied"));
    } catch (error) {
      // Back in the field, unless something else is being written by now.
      setReply((current) => (current.text ? current : { storyId: story.id, text }));
      toast.error(errorMessage(error, { namespace: "chat" }));
    }
  };
  const deleteStory = async () => {
    try {
      if (!(await asAccount(() => storyClient().deleteStory({ storyId: story.id })))) return;
      setRemoved(new Set(removed).add(story.id));
      removeStory(queryClient, story.id);
      toast(t("viewer.deleted"));
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "stories" }));
    }
  };

  const tap = Gesture.Tap()
    .runOnJS(true)
    .maxDuration(250)
    .onEnd((event) => (event.x < width * 0.3 ? previous() : next()));
  const hold = Gesture.LongPress()
    .runOnJS(true)
    .minDuration(220)
    .onStart(() => setHolding(true))
    .onFinalize(() => setHolding(false));
  const swipe = Gesture.Pan()
    .runOnJS(true)
    .minDistance(14)
    .onEnd((event) => {
      if (Math.abs(event.translationX) > Math.abs(event.translationY)) {
        if (event.translationX <= -SWIPE_REEL) goReel(1);
        else if (event.translationX >= SWIPE_REEL) goReel(-1);
      } else if (event.translationY >= SWIPE_CLOSE) close();
    });

  const passOn = [
    // The map is another screen: the story makes way for it.
    ...onMap.map((entry) => ({
      ...entry,
      onPress: () => {
        close();
        entry.onPress();
      },
    })),
    {
      key: "share",
      label: t("common:actions.share"),
      icon: <Share2 size={20} color={colors.ink} />,
      onPress: share.open,
    },
  ];
  const posted = toMillis(story.createdAt);
  const thing = itemThing(segment.item);
  const highlight = reel.highlight;
  return (
    <View className="flex-1 bg-black" testID="story-viewer">
      <GestureDetector gesture={Gesture.Race(swipe, hold, tap)}>
        <View className="absolute inset-0">
          {video ? (
            <View pointerEvents="none" style={{ flex: 1 }}>
              <VideoView
                player={player}
                style={{ flex: 1 }}
                contentFit="contain"
                nativeControls={false}
              />
            </View>
          ) : thing ? (
            <StoryGround />
          ) : (
            <Image
              testID="story-picture"
              source={pictureOf(segment)}
              style={{ flex: 1 }}
              contentFit="contain"
              onLoad={() => setReady(true)}
              onError={() => setReady(true)}
            />
          )}
        </View>
      </GestureDetector>
      <SafeAreaView className="flex-1 justify-between" pointerEvents="box-none">
        <View className="gap-2 px-3 pt-2" pointerEvents="box-none">
          <View className="flex-row gap-1">
            {segments.map((piece, index) => (
              <View key={piece.key} className="h-1 flex-1 overflow-hidden rounded-full bg-white/30">
                {index < position.segment ? (
                  <View className="h-full w-full bg-white" />
                ) : index === position.segment ? (
                  <Animated.View className="h-full bg-white" style={bar} />
                ) : null}
              </View>
            ))}
          </View>
          <View className="flex-row items-center gap-2">
            <UserFace testID="story-author-face" user={reel.user} size="sm" />
            {reel.highlight ? (
              <Text
                testID="story-highlight-title"
                className="shrink font-black text-white"
                numberOfLines={1}
              >
                {reel.highlight.title}
              </Text>
            ) : null}
            {reel.highlight ? (
              <UserName user={reel.user} size="xs" className="text-white/75" />
            ) : mine ? (
              <Text className="font-black text-white" numberOfLines={1}>
                {t("tray.mine")}
              </Text>
            ) : (
              <UserName testID="story-author" user={reel.user} className="font-black text-white" />
            )}
            {posted > 0 && (
              <Text className="text-sm text-white/70">{compactAge(i18n, posted)}</Text>
            )}
            <View className="ml-auto flex-row items-center gap-1">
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
              {(mine || reel.user) && (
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
              <Pressable
                testID="story-close"
                accessibilityRole="button"
                accessibilityLabel={t("viewer.close")}
                onPress={close}
                className={CONTROL}
              >
                <X color="white" size={24} />
              </Pressable>
            </View>
          </View>
          {/* Under the close button, where every viewer has them. */}
          <View className="flex-row items-start gap-2" pointerEvents="box-none">
            <View className="min-w-0 flex-1" pointerEvents="none">
              {story.title ? (
                <Text className="text-base font-bold text-white">{story.title}</Text>
              ) : null}
            </View>
            <ViewerActions
              shown={itemMedia(segment.item)}
              said={{ from: "story", mine }}
              onBusy={setKeeping}
            />
          </View>
        </View>
        {thing && (
          <SegmentThing
            key={segment.key}
            url={thing}
            onReady={() => setReady(true)}
            onLeave={close}
          />
        )}
        <KeyboardAvoidingView pointerEvents="box-none">
          <View className="gap-2 px-3 pb-3" pointerEvents="box-none">
            {segment.item.caption ? (
              <Text className="self-center rounded-xl bg-black/50 px-3 py-1.5 text-center text-base text-white">
                {segment.item.caption}
              </Text>
            ) : null}
            {mine ? (
              <Pressable
                testID="story-viewers"
                accessibilityRole="button"
                onPress={() => setSheet("viewers")}
                className="flex-row items-center gap-2 self-start rounded-full bg-black/50 px-4 py-2"
              >
                <Eye color="white" size={18} />
                <Text className="font-black text-white">
                  {t("viewer.views", { count: story.viewCount })}
                  {story.reactionCount > 0
                    ? ` · ${t("viewer.reactions", { count: story.reactionCount })}`
                    : ""}
                </Text>
              </Pressable>
            ) : (
              <>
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
                    <>
                      <TextInput
                        testID="story-reply-input"
                        value={words}
                        maxLength={STORY_REPLY_MAX}
                        onChangeText={(text) => setReply({ storyId: story.id, text })}
                        onFocus={() => setTyping(true)}
                        onBlur={() => setTyping(false)}
                        placeholder={t("viewer.replyPlaceholder", {
                          name: nameOf({ user: reel.user }),
                        })}
                        placeholderTextColor="rgba(255,255,255,0.6)"
                        className="flex-1 rounded-full border border-white/50 px-4 py-2.5 text-base text-white"
                        returnKeyType="send"
                        onSubmitEditing={() => void sendReply()}
                      />
                      <Pressable
                        testID="story-reply-send"
                        accessibilityRole="button"
                        accessibilityLabel={t("viewer.replySend")}
                        disabled={!words.trim()}
                        onPress={() => void sendReply()}
                        className={CONTROL}
                      >
                        <Send color="white" size={24} />
                      </Pressable>
                    </>
                  )}
                </View>
              </>
            )}
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
      {mine && (
        <ViewersSheet
          storyId={story.id}
          visible={sheet === "viewers"}
          onClose={() => setSheet(null)}
        />
      )}
      {!mine && (
        <EmojiPicker
          visible={sheet === "emoji"}
          once
          {...STORY_EMOJI}
          selected={myReaction ? [myReaction] : undefined}
          onPick={(emoji) => void react(emoji)}
          onClose={() => setSheet(null)}
        />
      )}
      {mine && (
        <HighlightPickerSheet
          storyId={story.id}
          visible={sheet === "highlight"}
          onClose={() => setSheet(null)}
        />
      )}
      <ActionSheet
        visible={sheet === "menu"}
        onClose={() => setSheet(null)}
        actions={
          mine
            ? [
                ...passOn,
                ...(highlight
                  ? [
                      {
                        key: "edit-highlight",
                        label: t("viewer.editHighlight"),
                        onPress: () =>
                          router.push({
                            pathname: "/stories/highlights/edit",
                            params: { highlightId: highlight.id },
                          }),
                      },
                      {
                        key: "delete-highlight",
                        label: t("viewer.deleteHighlight"),
                        destructive: true,
                        onPress: () =>
                          void confirm({
                            title: t("highlights.deleteTitle", { title: highlight.title }),
                            description: t("highlights.deleteBody"),
                            confirmLabel: t("highlights.delete"),
                            cancelLabel: t("highlights.cancel"),
                            danger: true,
                            onConfirm: async () => {
                              if (await deleteHighlight(highlight)) close();
                            },
                          }),
                      },
                    ]
                  : [
                      {
                        key: "add-to-highlight",
                        label: t("viewer.addToHighlight"),
                        onPress: () => setSheet("highlight"),
                      },
                    ]),
                {
                  key: "delete",
                  label: t("viewer.delete"),
                  destructive: true,
                  onPress: () =>
                    void confirm({
                      title: t("viewer.deleteTitle"),
                      description: t("viewer.deleteBody"),
                      confirmLabel: t("viewer.delete"),
                      cancelLabel: t("create.cancel"),
                      danger: true,
                      onConfirm: () => void deleteStory(),
                    }),
                },
              ]
            : [
                ...passOn,
                {
                  key: "report",
                  label: t("viewer.report"),
                  destructive: true,
                  onPress: () => setSheet("report"),
                },
              ]
        }
      />
      {share.sheet}
      <ReportSheet
        subject={sheet === "report" ? { type: common.SubjectType.STORY, id: story.id } : null}
        onClose={() => setSheet(null)}
      />
    </View>
  );
}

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
      <LinkCard url={url} onLeave={onLeave} />
    </View>
  );
}
