import { engagement, type shorts } from "@tokuly/api";
import { compactCount } from "@tokuly/core/engagement";
import {
  captionParts,
  type FeedEntry,
  type SlideLoad,
  StayMeter,
  shortSubject,
  soundTitle,
} from "@tokuly/core/shorts";
import { useEventListener } from "expo";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";
import { Music, Play, Volume2, VolumeX } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { create } from "zustand";
import { UserFace, UserName } from "#/components/identity";
import { SoundLink } from "#/components/named-links";
import { toast } from "#/components/toast";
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
import { mediaUrl } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { useLayout } from "#/lib/layout";
import { pictureUrl } from "#/lib/picture";
import { useRenditionLimit } from "#/lib/playback";
import { feedClient, reportStay, useSaveShort, useShortShareLink } from "./data";

/** Two taps closer than this are a double tap. */
const DOUBLE_TAP_MS = 280;

/** Sound on or off, for every short of the feed (a choice that holds while scrolling). */
export const useShortsSound = create<{ muted: boolean; toggle(): void }>((set) => ({
  muted: false,
  toggle: () => set((state) => ({ muted: !state.muted })),
}));

function _Action({
  testID,
  label,
  icon,
  count,
  onPress,
}: {
  testID: string;
  label: string;
  icon: React.ReactNode;
  count?: string;
  onPress(): void;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      className="items-center gap-1"
    >
      <View className="rounded-full bg-black/30 p-2.5">{icon}</View>
      {count !== undefined && (
        <Text testID={`${testID}-count`} className="text-xs font-black text-white">
          {count}
        </Text>
      )}
    </Pressable>
  );
}

/**
 * Where a label at the top of a slide starts, below the safe area: under the
 * shorts tab's top bar (its 40 px glass buttons, 4 px from the safe area)
 * with a gap of 8, so it never sits on the bar's buttons.
 */
const BELOW_TOP_BAR = 52;

/**
 * One short of a swipe feed. The one on screen plays (looping, with the
 * feed's sound setting; with autoplay off it waits for a tap) and the next one
 * loads ahead; the others show their cover. A double tap likes; every stay is measured and reported.
 * It fills a phone's screen; a wider window has it whole in the middle, as the web does.
 */
export function ShortSlide({
  entry,
  load,
  height,
  source,
  index,
}: {
  entry: FeedEntry;
  load: SlideLoad;
  height: number;
  source: shorts.PlaybackSource;
  index: number;
}) {
  const short = entry.short;
  const { t } = useTranslation("shorts");
  const live = load === "playing" || load === "preloading";
  const cover = pictureUrl(short.cover, 400);
  const insets = useSafeAreaInsets();
  const wide = useLayout().widthClass !== "compact";
  return (
    <View
      testID={`short-slide-${index}`}
      style={{ height, width: "100%", maxWidth: wide ? (height * 9) / 16 : undefined }}
      className="self-center bg-black"
    >
      {live ? (
        <Player entry={entry} playing={load === "playing"} source={source} cover={cover} />
      ) : load === "cover" && cover ? (
        <Image source={cover} style={{ flex: 1 }} contentFit="cover" />
      ) : null}
      <Overlay entry={entry} />
      {entry.repeat && (
        <Text
          testID="short-repeat"
          style={{ top: insets.top + BELOW_TOP_BAR }}
          className="absolute left-4 rounded-full bg-black/40 px-3 py-1 text-xs font-black text-white"
        >
          {t("reason.repeat")}
        </Text>
      )}
    </View>
  );
}

function Player({
  entry,
  playing,
  source,
  cover,
}: {
  entry: FeedEntry;
  playing: boolean;
  source: shorts.PlaybackSource;
  cover: string | undefined;
}) {
  const short = entry.short;
  const muted = useShortsSound((state) => state.muted);
  const uri = mediaUrl(short.playback?.hlsUrl || short.playback?.mp4Url);
  const player = useVideoPlayer(uri ? { uri } : null, (created) => {
    created.loop = true;
  });
  useRenditionLimit(player, short.playback);
  const [started, setStarted] = useState(false);
  const autoplay = useAutoplay();
  // On screen and still until a tap: a play mark says so.
  const [waits, setWaits] = useState(false);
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

  // On screen it plays, or waits for a tap with autoplay off; off screen (loading ahead, or
  // swiped past) it is held at the start.
  useEffect(() => {
    if (playing) return;
    player.pause();
    player.currentTime = 0;
    setWaits(false);
  }, [player, playing]);
  useEffect(() => {
    if (!playing || autoplay === undefined) return;
    if (autoplay) player.play();
    else if (!player.playing) setWaits(true);
  }, [player, playing, autoplay]);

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
      reportStay(feed, short.id, source, stay.read(Date.now()));
      meter.current = new StayMeter();
    };
  }, [playing, short.id, source]);

  // A double tap likes, a single one pauses or plays. Plain presses: the list around the
  // slide keeps the swipe to itself.
  const lastTap = useRef(0);
  const single = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(single.current), []);
  const onTap = () => {
    const now = Date.now();
    clearTimeout(single.current);
    if (now - lastTap.current < DOUBLE_TAP_MS) {
      lastTap.current = 0;
      if (!liked) void like(true);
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
    <Pressable testID="short-player" accessibilityRole="button" onPress={onTap} style={{ flex: 1 }}>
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
          <View className="rounded-full bg-black/40 p-4">
            <Play color="white" fill="white" size={36} />
          </View>
        </View>
      )}
    </Pressable>
  );
}

function Overlay({ entry }: { entry: FeedEntry }) {
  const short = entry.short;
  const { t, i18n } = useTranslation("shorts");
  const { muted, toggle } = useShortsSound();
  const channel = short.channel;
  const subject = shortSubject(short);
  const save = useSaveShort(short);
  const shareLink = useShortShareLink(short);
  const parts = captionParts(short.caption, short.hashtags, short.mentions);
  const _count = (value: number) => compactCount(value, i18n.language);
  // The system's bar lies over a page that covers the tab bar: a tablet's is taller than a phone's.
  const { bottom } = useSafeAreaInsets();
  return (
    <>
      <View pointerEvents="box-none" className="absolute right-3" style={{ bottom: bottom + 96 }}>
        <ContentActions layout="rail" onMedia>
          <LikeAction subject={subject} testID="short-like" />
          <CommentAction
            subject={subject}
            off={!short.commentsEnabled}
            count={Number(short.commentCount)}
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
          <SaveAction
            subject={subject}
            own={{
              saved: short.viewer?.saved ?? false,
              count: Number(short.saveCount),
              onChange: () =>
                void save().catch((error) =>
                  toast.error(errorMessage(error, { namespace: "shorts" })),
                ),
            }}
            showCount
            testID="short-save"
          />
          <MoreAction
            subject={subject}
            label={short.caption}
            report={!short.viewer?.isOwner}
            testID="short-more"
          />
          <ActionButton
            icon={muted ? VolumeX : Volume2}
            label={t(muted ? "player.unmute" : "player.mute")}
            onPress={toggle}
            testID="short-sound"
          />
        </ContentActions>
      </View>
      <View
        pointerEvents="box-none"
        className="absolute right-20 left-4 gap-2"
        style={{ bottom: bottom + 24 }}
      >
        <View className="flex-row items-center gap-2">
          {entry.friend ? <UserFace user={entry.friend} size="xs" /> : null}
          <UserName testID="short-channel" channel={channel} className="font-black text-white" />
        </View>
        {short.caption ? (
          <Text testID="short-caption" className="text-sm text-white" numberOfLines={3}>
            {parts.map((part, at) =>
              part.kind === "hashtag" ? (
                <Text
                  key={`${at}-${part.text}`}
                  className="font-black text-white"
                  onPress={() =>
                    router.push({ pathname: "/shorts/tag/[tag]", params: { tag: part.tag } })
                  }
                >
                  {part.text}
                </Text>
              ) : (
                <Text key={`${at}-${part.text}`}>{part.text}</Text>
              ),
            )}
          </Text>
        ) : null}
        {short.sound ? (
          <View className="flex-row items-center gap-1.5">
            <Music color="white" size={14} />
            <SoundLink
              testID="short-sound-page"
              soundId={short.sound.id}
              name={soundTitle(short.sound, (name) => t("sound.original", { name }))}
              className="flex-shrink text-xs font-bold text-white"
              numberOfLines={1}
            />
          </View>
        ) : null}
      </View>
    </>
  );
}
