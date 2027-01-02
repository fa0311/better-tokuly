import { engagement, shorts } from "@tokuly/api";
import {
  captionParts,
  type FeedEntry,
  reasonOf,
  type SlideLoad,
  StayMeter,
  StayReports,
  shortSubject,
  soundTitle,
  stayReport,
} from "@tokuly/core/shorts";
import { numbersHref } from "@tokuly/core/video/numbers";
import { useEventListener } from "expo";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";
import {
  BarChart3,
  Columns2,
  EyeOff,
  Layers,
  Music,
  Pencil,
  Play,
  Shuffle,
  Volume2,
  VolumeX,
} from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, type GestureResponderEvent, Pressable, Text, View } from "react-native";
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { SheetAction } from "#/components/action-sheet";
import { UserFace, UserName, useNameOf } from "#/components/identity";
import { SoundLink } from "#/components/named-links";
import { SCRIM_FADE, Scrim } from "#/components/scrim";
import { ScrollView } from "#/components/scroll-view";
import { useEmojiText } from "#/features/emoji/emoji-text";
import {
  ActionButton,
  CommentAction,
  ContentActions,
  LikeAction,
  MoreAction,
  SaveAction,
  ShareAction,
} from "#/features/engagement/content-actions";
import { useEngagement, useLike } from "#/features/engagement/data";
import { useSubjectLive } from "#/features/engagement/live";
import { useAutoplay } from "#/features/settings/preferences";
import { SubscribeButton } from "#/features/video/subscribe-button";
import { mediaUrl } from "#/lib/config";
import { useFilmHeard } from "#/lib/film-heard";
import { useLayout } from "#/lib/layout";
import { pictureUrl } from "#/lib/picture";
import { useRenditionLimit } from "#/lib/playback";
import { useTheme } from "#/lib/theme";
import { feedClient, useNotInterested, useShortShareLink } from "./data";
import { type Heart as Given, Hearts } from "./hearts";
import { RemixesSheet } from "./remixes-sheet";
import { setShortsMuted, useShortsSound } from "./sound";

/** The stays on their way to the server (`StayReports` of `@tokuly/core/shorts`). */
const stays = new StayReports();

/** Two taps closer than this are a double tap. */
const DOUBLE_TAP_MS = 280;

/** A press this long plays at double speed until it is let go. */
const HOLD_MS = 420;

/** Where the bar over a slide ends, below the safe area: its 40 px glass buttons, 4 px from it, and a gap of 8. */
const BELOW_TOP_BAR = 52;

/**
 * One short of a swipe feed. The one on screen plays (looping, with the
 * feed's sound setting; with autoplay off it waits for a tap) and the next one
 * loads ahead; the others show their cover. A double tap likes, a press that is held plays at double
 * speed; every stay is measured and reported.
 * It fills a phone's screen; a wider window has it whole in the middle, as the web does.
 */
export function ShortSlide({
  entry,
  load,
  height,
  source,
  index,
  underHeader = false,
}: {
  entry: FeedEntry;
  load: SlideLoad;
  height: number;
  source: shorts.PlaybackSource;
  index: number;
  /** A header stands over it, and not the system's bar. */
  underHeader?: boolean;
}) {
  const short = entry.short;
  const live = load === "playing" || load === "preloading";
  const cover = pictureUrl(short.cover, 400);
  const { top } = useSafeAreaInsets();
  const barEnd = (underHeader ? 0 : top) + BELOW_TOP_BAR;
  const progress = useSharedValue(0);
  const wide = useLayout().widthClass !== "compact";
  return (
    <View
      testID={`short-slide-${index}`}
      style={{ height, width: "100%", maxWidth: wide ? (height * 9) / 16 : undefined }}
      className="self-center bg-black"
    >
      {live ? (
        <Player
          entry={entry}
          playing={load === "playing"}
          source={source}
          cover={cover}
          progress={progress}
          barEnd={barEnd}
        />
      ) : load === "cover" && cover ? (
        <Image source={cover} style={{ flex: 1 }} contentFit="cover" />
      ) : null}
      <Overlay entry={entry} height={height} />
      {load === "playing" && <Progress progress={progress} />}
      {/* Behind the bar that lies on every slide: the tab's, or the header with the way back. */}
      <Scrim from="top" style={{ bottom: "auto", height: barEnd + SCRIM_FADE }} />
    </View>
  );
}

function Player({
  entry,
  playing,
  source,
  cover,
  progress,
  barEnd,
}: {
  entry: FeedEntry;
  playing: boolean;
  source: shorts.PlaybackSource;
  cover: string | undefined;
  /** How much of it has played, 0 to 1. */
  progress: SharedValue<number>;
  /** Down to where the bar over the slide reaches. */
  barEnd: number;
}) {
  const { t } = useTranslation("shorts");
  const short = entry.short;
  const muted = useShortsSound(({ muted, read }) => muted || !read);
  const uri = mediaUrl(short.playback?.hlsUrl || short.playback?.mp4Url);
  const player = useVideoPlayer(uri ? { uri } : null, (created) => {
    created.loop = true;
    created.timeUpdateEventInterval = 0.25;
  });
  useRenditionLimit(player, short.playback);
  const [started, setStarted] = useState(false);
  const autoplay = useAutoplay();
  // On screen and still until a tap: a play mark says so.
  const [waits, setWaits] = useState(false);
  // What the player says of itself: on its way, or not to be played at all.
  const [status, setStatus] = useState(player.status);
  const [fast, setFast] = useState(false);
  const [hearts, setHearts] = useState<Given[]>([]);
  const meter = useRef(new StayMeter());
  const subject = shortSubject(short);
  const like = useLike(subject);
  const { data: counts } = useEngagement(subject);
  useSubjectLive(subject, playing);
  const liked = counts
    ? counts.viewerReaction?.kind === engagement.ReactionKind.LIKE
    : (short.viewer?.liked ?? false);

  useEffect(() => {
    player.muted = muted;
  }, [player, muted]);
  // It stops by itself when another page is in front (`Pager`); what plays on under this one is not heard.
  useFilmHeard(playing && !muted);

  // On screen it plays, or waits for a tap with autoplay off; off screen (loading ahead, or
  // swiped past) it is held at the start.
  useEffect(() => {
    if (playing) return;
    player.pause();
    player.currentTime = 0;
    setWaits(false);
    progress.value = 0;
  }, [player, playing, progress]);
  useEffect(() => {
    if (!playing || autoplay === undefined) return;
    if (autoplay) player.play();
    else if (!player.playing) setWaits(true);
  }, [player, playing, autoplay]);

  useEventListener(player, "statusChange", (now) => setStatus(now.status));
  useEventListener(player, "timeUpdate", ({ currentTime }) => {
    progress.value = player.duration > 0 ? Math.min(1, currentTime / player.duration) : 0;
  });
  useEventListener(player, "playingChange", ({ isPlaying }) => {
    if (isPlaying) {
      setStarted(true);
      setWaits(false);
      meter.current.play(Date.now());
    } else meter.current.pause(Date.now());
  });
  useEventListener(player, "playToEnd", () => meter.current.complete(Date.now()));

  // A stay ends when the short leaves the screen: it is reported, and the next one starts afresh.
  useEffect(() => {
    if (!playing) return;
    const stay = meter.current;
    // The account watching is the one in use now, when the stay begins.
    const feed = feedClient();
    return () => {
      stays.add(feed, stayReport(short, source, stay.read(Date.now())));
      meter.current = new StayMeter();
    };
  }, [playing, short.id, source]);

  // A double tap likes, a single one pauses or plays. Plain presses: the list around the
  // slide keeps the swipe to itself.
  const lastTap = useRef(0);
  const single = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(single.current), []);
  const speed = (held: boolean) => {
    player.playbackRate = held ? 2 : 1;
    setFast(held);
  };
  const onTap = ({ nativeEvent: { locationX: x, locationY: y } }: GestureResponderEvent) => {
    const now = Date.now();
    clearTimeout(single.current);
    if (now - lastTap.current < DOUBLE_TAP_MS) {
      lastTap.current = 0;
      if (!liked) void like(true);
      setHearts((given) => [...given, { id: now, x, y }]);
      return;
    }
    lastTap.current = now;
    single.current = setTimeout(() => {
      if (player.playing) {
        player.pause();
        setWaits(true);
      } else player.play();
    }, DOUBLE_TAP_MS);
  };

  return (
    <Pressable
      testID="short-player"
      accessibilityRole="button"
      accessibilityLabel={t(waits ? "player.play" : "player.pause")}
      onPress={onTap}
      onLongPress={() => {
        if (playing && player.playing) speed(true);
      }}
      delayLongPress={HOLD_MS}
      onPressOut={() => {
        if (fast) speed(false);
      }}
      style={{ flex: 1 }}
    >
      {/* The native video view would take the touch: taps and the feed's swipe go around it. */}
      <View pointerEvents="none" style={{ flex: 1 }}>
        <VideoView player={player} style={{ flex: 1 }} contentFit="cover" nativeControls={false} />
      </View>
      {!started && cover ? (
        <Image source={cover} style={{ position: "absolute", inset: 0 }} contentFit="cover" />
      ) : null}
      {waits && (
        <View
          testID="short-waits"
          pointerEvents="none"
          className="absolute inset-0 items-center justify-center"
        >
          <View className="rounded-full bg-black/55 p-4">
            <Play color="white" fill="white" size={36} />
          </View>
        </View>
      )}
      {playing && !waits && (status === "loading" || status === "error") && (
        <View
          testID={`short-${status}`}
          pointerEvents="none"
          className="absolute inset-0 items-center justify-center px-10"
        >
          {status === "loading" ? (
            <ActivityIndicator color="white" size="large" />
          ) : (
            <Text
              accessibilityRole="alert"
              className="overflow-hidden rounded-2xl bg-black/55 px-4 py-2 text-center font-black text-white"
            >
              {t("player.failed")}
            </Text>
          )}
        </View>
      )}
      {fast && (
        <View
          testID="short-fast"
          pointerEvents="none"
          className="absolute inset-x-0 items-center"
          style={{ top: barEnd }}
        >
          <Text className="overflow-hidden rounded-full bg-black/55 px-3 py-1 text-sm font-black text-white">
            {t("player.fast")}
          </Text>
        </View>
      )}
      <Hearts
        hearts={hearts}
        onGone={(id) => setHearts((given) => given.filter((heart) => heart.id !== id))}
      />
    </Pressable>
  );
}

/** How far the short on screen is, along its foot. */
function Progress({ progress }: { progress: SharedValue<number> }) {
  const { bottom } = useSafeAreaInsets();
  const played = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));
  return (
    <View
      testID="short-progress"
      pointerEvents="none"
      className="absolute inset-x-0 h-1 bg-white/25"
      style={{ bottom }}
    >
      <Animated.View style={[{ height: "100%", backgroundColor: "#ffffff" }, played]} />
    </View>
  );
}

/** What the creator wrote, two lines of it until asked for the rest: its tags and the people it names are links. */
function Caption({ short, height }: { short: shorts.Short; height: number }) {
  const { t } = useTranslation("shorts");
  const emojiText = useEmojiText();
  const [open, setOpen] = useState(false);
  if (!short.caption) return null;
  const words = (
    <Text
      testID="short-caption"
      className="text-sm text-white"
      numberOfLines={open ? undefined : 2}
    >
      {captionParts(short.caption, short.hashtags, short.mentions).map((part, at) =>
        part.kind === "text" ? (
          <Text key={`${at}-${part.text}`}>{emojiText(part.text, 14)}</Text>
        ) : (
          <Text
            key={`${at}-${part.text}`}
            accessibilityRole="link"
            className="font-black text-white"
            onPress={() =>
              part.kind === "hashtag"
                ? router.push({ pathname: "/shorts/tag/[tag]", params: { tag: part.tag } })
                : router.push(`/u/${part.handle}`)
            }
          >
            {part.text}
          </Text>
        ),
      )}
    </Text>
  );
  return (
    <View>
      {open ? (
        <ScrollView nestedScrollEnabled style={{ maxHeight: height * 0.38 }}>
          {words}
        </ScrollView>
      ) : (
        words
      )}
      {(short.caption.length > 60 || short.caption.includes("\n")) && (
        <Pressable
          testID="short-caption-more"
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          hitSlop={8}
          className="self-start pt-0.5"
          onPress={() => setOpen((before) => !before)}
        >
          <Text className="text-sm font-black text-white">
            {t(open ? "caption.less" : "caption.more")}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

/** The line above the channel saying why the short is here, as on the web. */
function Reason({ entry }: { entry: FeedEntry }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("shorts");
  const emojiText = useEmojiText();
  const reason = reasonOf(entry);
  if (!reason) return null;
  const words =
    "hashtag" in reason
      ? `#${reason.hashtag}`
      : reason.key === "friend"
        ? t("reason.friend", { name: nameOf(reason) })
        : t(`reason.${reason.key}`);
  return (
    <View className="max-w-full self-start rounded-full bg-black/55 px-2.5 py-0.5">
      <Text
        testID={"hashtag" in reason ? "short-hashtag" : `short-${reason.key}`}
        numberOfLines={1}
        className="text-xs font-black text-white"
      >
        {emojiText(words, 12)}
      </Text>
    </View>
  );
}

function Overlay({ entry, height }: { entry: FeedEntry; height: number }) {
  const nameOf = useNameOf();
  const short = entry.short;
  const { t } = useTranslation("shorts");
  const muted = useShortsSound((state) => state.muted);
  const channel = short.channel;
  const subject = shortSubject(short);
  const shareLink = useShortShareLink(short);
  const own = short.viewer?.isOwner ?? false;
  const original = short.remixOf?.shortId ? short.remixOf : undefined;
  const actions = useShortMenu(short, () => setRemixes(true));
  const [remixes, setRemixes] = useState(false);
  // The system's bar lies over a page that covers the tab bar: a tablet's is taller than a phone's.
  const { bottom } = useSafeAreaInsets();
  return (
    <>
      {/* Before the buttons, which stand on its shade and not under it. */}
      <View
        pointerEvents="box-none"
        className="absolute inset-x-0 bottom-0 gap-2 pr-20 pl-4"
        style={{ paddingTop: SCRIM_FADE, paddingBottom: bottom + 24 }}
      >
        <Scrim from="bottom" />
        <Reason entry={entry} />
        <View className="flex-row items-center gap-2">
          <UserFace channel={channel} size="sm" outlined />
          <UserName
            testID="short-channel"
            channel={channel}
            className="shrink font-black text-white"
          />
          {channel && !own && !short.viewer?.subscribed && (
            <SubscribeButton channel={channel} subscribed={false} size="sm" />
          )}
        </View>
        <Caption short={short} height={height} />
        {original && (
          <Pressable
            testID="short-original"
            accessibilityRole="link"
            className="flex-row items-center gap-1.5"
            onPress={() => router.push(`/shorts/shared/${original.shortId}`)}
          >
            <Shuffle color="white" size={14} />
            <Text numberOfLines={1} className="shrink text-xs font-bold text-white">
              {t(original.kind === shorts.RemixKind.DUET ? "slide.duetOf" : "slide.remixOf", {
                name: nameOf({ channel: original.channel }),
              })}
            </Text>
          </Pressable>
        )}
        {short.sound ? (
          <View className="flex-row items-center gap-1.5">
            <Music color="white" size={14} />
            <SoundLink
              testID="short-sound-page"
              soundId={short.sound.id}
              name={soundTitle(short.sound, (name) => t("sound.original", { name }), nameOf)}
              className="flex-shrink text-xs font-bold text-white"
              numberOfLines={1}
            />
          </View>
        ) : null}
      </View>
      <View pointerEvents="box-none" className="absolute right-3" style={{ bottom: bottom + 96 }}>
        <ContentActions layout="rail" onMedia>
          <LikeAction subject={subject} testID="short-like" />
          <CommentAction
            subject={subject}
            off={!short.commentsEnabled}
            count={Number(short.commentCount)}
            subjectAuthor={{ channel }}
            testID="short-comments"
          />
          <ShareAction
            subject={subject}
            title={short.caption}
            record={shareLink}
            count={Number(short.shareCount)}
            showCount
            testID="short-share"
          />
          <SaveAction subject={subject} showCount testID="short-save" />
          <MoreAction
            subject={subject}
            actions={actions}
            label={short.caption}
            report={!short.viewer?.isOwner}
            testID="short-more"
          />
          <ActionButton
            icon={muted ? VolumeX : Volume2}
            label={t(muted ? "player.unmute" : "player.mute")}
            onPress={() => setShortsMuted(!muted)}
            testID="short-sound"
          />
        </ContentActions>
      </View>
      {remixes && <RemixesSheet short={short} onClose={() => setRemixes(false)} />}
    </>
  );
}

/**
 * A short's own entries in its menu, as the web's: editing and numbers for its owner, "not
 * interested" for everyone else, making a remix or a duet where the creator allows it, and those made.
 */
function useShortMenu(short: shorts.Short, onRemixes: () => void): SheetAction[] {
  const { t } = useTranslation("shorts");
  const { colors } = useTheme();
  const notInterested = useNotInterested(short);
  const own = short.viewer?.isOwner ?? false;
  const icon = (Icon: typeof Music) => <Icon size={20} color={colors.ink} />;
  const remix = (kind: "remix" | "duet") =>
    router.push({ pathname: "/shorts/new", params: { remix: short.shortId, kind } });
  return [
    ...(own
      ? [
          {
            key: "edit",
            label: t("menu.edit"),
            icon: icon(Pencil),
            onPress: () => router.push(`/shorts/studio/${short.shortId}`),
          },
          {
            key: "analytics",
            label: t("menu.analytics"),
            icon: icon(BarChart3),
            onPress: () => router.push(numbersHref({ kind: "shorts", short: short.shortId })),
          },
        ]
      : [
          {
            key: "not-interested",
            label: t("menu.notInterested"),
            icon: icon(EyeOff),
            onPress: () => void notInterested(),
          },
        ]),
    ...(short.allowRemix || own
      ? [
          {
            key: "remix",
            label: t("menu.remix"),
            icon: icon(Shuffle),
            onPress: () => remix("remix"),
          },
        ]
      : []),
    ...(short.allowDuet || own
      ? [{ key: "duet", label: t("menu.duet"), icon: icon(Columns2), onPress: () => remix("duet") }]
      : []),
    ...(short.remixCount > 0n
      ? [
          {
            key: "remixes",
            label: t("menu.remixes", { count: Number(short.remixCount) }),
            icon: icon(Layers),
            onPress: onRemixes,
          },
        ]
      : []),
  ];
}
