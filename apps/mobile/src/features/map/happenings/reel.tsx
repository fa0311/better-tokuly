import { Marker } from "@maplibre/maplibre-react-native";
import { useQuery } from "@tanstack/react-query";
import { toMillis } from "@tokuly/api";
import { compactAge, listed } from "@tokuly/core/format";
import { reelAt, reelQuery } from "@tokuly/core/happenings";
import { Image } from "expo-image";
import { router } from "expo-router";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react-native";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { Chip } from "#/components/card";
import { IconButton } from "#/components/icon-button";
import { UserFace, useNameOf } from "#/components/identity";
import { NotRead, notRead } from "#/components/page";
import { ShortText } from "#/components/short-text";
import { hrefOf } from "#/features/navigation/destinations";
import { useMe } from "#/features/session/store";
import { mediaUrl } from "#/lib/config";
import { useScreenInFront } from "#/lib/screen-in-front";
import { sticker, useTheme } from "#/lib/theme";
import { mapStoryClient, useFriendsById } from "../data";
import { LAYERS } from "./geometry";
import { useHappenings, useLeft } from "./store";

/** How long one item stays up before the reel moves on. */
const ITEM_MS = 6_000;

/** Whose reel it is, for the head of its sheet: a friend at once, anybody else once it is read. */
export function useReelHead(userId: string | undefined) {
  const { t } = useTranslation("map");
  const nameOf = useNameOf();
  const friend = useFriendsById()[userId ?? ""];
  const viewerId = useMe()?.user?.id ?? "";
  const { data } = useQuery({
    ...reelQuery(mapStoryClient, userId ?? "", viewerId),
    enabled: userId !== undefined,
  });
  const user = friend?.user ?? data?.user;
  return { user, title: friend?.nickname || nameOf({ user }) || t("stories.title") };
}

/**
 * One friend's reel: each thing they did at a place in turn, with the map moving to where it
 * happened. It is over at once when they are no longer seen on the map, or what plays left it.
 */
export function ReelPanel({
  userId,
  now,
  onMove,
  onDone,
}: {
  userId: string;
  now: number;
  onMove(lng: number, lat: number): void;
  onDone(): void;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("map");
  const { colors } = useTheme();
  const inFront = useScreenInFront();
  const viewerId = useMe()?.user?.id ?? "";
  const read = useQuery(reelQuery(mapStoryClient, userId, viewerId));
  const reel = read.data;
  const [playing, setPlaying] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const seen = useRef(new Set<string>());

  const items = reel?.items ?? [];
  const at = reelAt(items, playing);
  const current = at ?? 0;
  const activity = at === undefined ? undefined : items[at]?.activity;
  if (playing === null && activity) setPlaying(activity.id);
  const last = current >= items.length - 1;
  const go = (index: number) => setPlaying(items[index]?.activity?.id ?? null);

  const next = () => (last ? onDone() : go(current + 1));
  const latest = useRef({ onMove, onDone, next });
  useLayoutEffect(() => {
    latest.current = { onMove, onDone, next };
  });
  const user = reel?.user;
  const activityId = activity?.id;
  const label = activity?.kindLabel ?? "";
  const lat = activity?.where?.point?.lat;
  const lng = activity?.where?.point?.lng;
  // Each item: move the map there, stand its person there, and remember that it was watched.
  useEffect(() => {
    if (!activityId || !user) return;
    if (lat !== undefined && lng !== undefined) {
      latest.current.onMove(lng, lat);
      useHappenings.setState({ playing: { user, lat, lng, label } });
    }
    if (!seen.current.has(activityId)) {
      seen.current.add(activityId);
      void mapStoryClient()
        .markMapStorySeen({ activityIds: [activityId] })
        .catch(() => undefined);
    }
    return () => useHappenings.setState({ playing: null });
  }, [activityId, user, lat, lng, label]);

  // Whoever leaves the map takes their reel along; one opened of somebody without a pin plays on.
  const over = useLeft(userId) || at === undefined;
  useLayoutEffect(() => {
    if (over) latest.current.onDone();
  }, [over]);

  const running = !paused && inFront ? activityId : undefined;
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => latest.current.next(), ITEM_MS);
    return () => clearTimeout(timer);
  }, [running]);

  if (over) return null;
  if (notRead(read))
    return (
      <NotRead
        compact
        query={read}
        namespace="map"
        loading={<ActivityIndicator className="h-32" color={colors.brand} />}
      />
    );
  if (!activity)
    return <Text className="py-8 text-center text-sm text-ink-soft">{t("stories.empty")}</Text>;
  const picture = mediaUrl(activity.imageUrl);
  return (
    <View testID="reel-panel" className="gap-3">
      <View className="flex-row gap-1" accessibilityElementsHidden>
        {items.map((entry, position) => (
          <View
            key={entry.activity?.id ?? position}
            className={`h-1.5 flex-1 rounded-full ${position <= current ? "bg-brand" : "bg-surface-3"}`}
          />
        ))}
      </View>
      <View testID="reel-item" accessibilityLiveRegion="polite" className="gap-2">
        <View className="flex-row items-center gap-2">
          <Chip tone="brandSoft">{activity.kindLabel}</Chip>
          <Text className="flex-1 text-[11px] font-black text-ink-soft">
            {compactAge(i18n, toMillis(activity.occurredAt), now)}
          </Text>
          <Text className="text-[11px] font-black text-ink-soft">
            {current + 1} / {items.length}
          </Text>
        </View>
        {picture && (
          <Image
            source={picture}
            contentFit="cover"
            style={{ width: "100%", aspectRatio: 16 / 9, borderRadius: 16 }}
          />
        )}
        <ShortText className="text-base font-black text-ink">{activity.summary}</ShortText>
        {activity.withUsers.length > 0 && (
          <Text className="text-xs font-bold text-ink-soft">
            {t("stories.with", {
              names: listed(
                i18n.language,
                activity.withUsers.map((other) => nameOf({ user: other })),
              ),
            })}
          </Text>
        )}
        {activity.path !== "" && activity.path !== "/map" && (
          <Pressable
            accessibilityRole="link"
            onPress={() => router.push(hrefOf(activity.path) as never)}
            className="min-h-11 justify-center self-start active:opacity-70"
          >
            <Text className="text-sm font-bold text-brand">{t("stories.open")} →</Text>
          </Pressable>
        )}
      </View>
      <View className="flex-row items-center justify-between">
        <IconButton
          testID="reel-previous"
          look="sticker"
          label={t("stories.previous")}
          disabled={current === 0}
          icon={<ChevronLeft size={20} color={colors.ink} />}
          onPress={() => go(current - 1)}
        />
        <IconButton
          testID="reel-pause"
          look="sticker"
          label={paused ? t("stories.resume") : t("stories.pause")}
          icon={
            paused ? <Play size={20} color={colors.ink} /> : <Pause size={20} color={colors.ink} />
          }
          onPress={() => setPaused(!paused)}
        />
        <IconButton
          testID="reel-next"
          look="sticker"
          label={t("stories.next")}
          icon={<ChevronRight size={20} color={colors.ink} />}
          onPress={next}
        />
      </View>
    </View>
  );
}

/** Whose reel plays, standing where its item happened. */
export function PlayingPin() {
  const { colors } = useTheme();
  const playing = useHappenings((state) => state.playing);
  if (!playing) return null;
  const { user, lat, lng, label } = playing;
  return (
    <Marker id="playing" lngLat={[lng, lat]} anchor="bottom" style={{ zIndex: LAYERS.pop }}>
      <View pointerEvents="none" className="items-center">
        <UserFace link={false} user={user} size="md" outlined />
        {label !== "" && (
          <View className="mt-1 rounded-full bg-lime px-2 py-0.5" style={sticker(colors, "sm")}>
            <Text numberOfLines={1} className="text-[11px] font-black text-[#17122b]">
              {label}
            </Text>
          </View>
        )}
      </View>
    </Marker>
  );
}
