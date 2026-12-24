import { Marker } from "@maplibre/maplibre-react-native";
import { useQuery } from "@tanstack/react-query";
import { feed, toMillis } from "@tokuly/api";
import { compactAge } from "@tokuly/core/format";
import { mapKeys } from "@tokuly/core/map";
import { Image } from "expo-image";
import { router } from "expo-router";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { IconButton } from "#/components/icon-button";
import { nameOf, UserFace } from "#/components/identity";
import { hrefOf } from "#/features/navigation/destinations";
import { api } from "#/lib/api";
import { mediaUrl } from "#/lib/config";
import { useScreenInFront } from "#/lib/screen-in-front";
import { sticker, useTheme } from "#/lib/theme";
import { LAYERS } from "./geometry";
import { useHappenings, useLeft } from "./store";

/** How long one item stays up before the reel moves on. */
const ITEM_MS = 6_000;

const mapStoryClient = () => api().service(feed.MapStoryService);

/**
 * One friend's reel: each thing they did at a place in turn, with the map moving to where it
 * happened. It is over at once when they are no longer seen on the map.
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
  const { t, i18n } = useTranslation("map");
  const { colors } = useTheme();
  const inFront = useScreenInFront();
  const { data: reel, isPending } = useQuery({
    queryKey: mapKeys.storyReel(userId),
    queryFn: async () => {
      const { reels } = await mapStoryClient().listMapStories({ userId });
      return reels.find((entry) => entry.user?.id === userId) ?? null;
    },
    staleTime: 30_000,
  });
  const [index, setIndex] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const seen = useRef(new Set<string>());

  const items = reel?.items ?? [];
  // Start at the first item not watched yet.
  const start = Math.max(
    0,
    items.findIndex((item) => !item.seen),
  );
  const current = Math.min(index ?? start, Math.max(0, items.length - 1));
  const activity = items[current]?.activity;
  const last = current >= items.length - 1;

  const latest = useRef({ onMove, onDone });
  useEffect(() => {
    latest.current = { onMove, onDone };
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
  const left = useLeft(userId);
  useEffect(() => {
    if (left) latest.current.onDone();
  }, [left]);

  const runs = !paused && inFront && activityId !== undefined;
  useEffect(() => {
    if (!runs) return;
    const timer = setTimeout(
      () => (last ? latest.current.onDone() : setIndex(current + 1)),
      ITEM_MS,
    );
    return () => clearTimeout(timer);
  }, [runs, last, current]);

  if (left) return null;
  if (isPending) return <ActivityIndicator className="h-32" color={colors.brand} />;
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
          <Text className="shrink rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-black text-brand">
            {activity.kindLabel}
          </Text>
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
        <Text className="text-base font-black text-ink">{activity.summary}</Text>
        {activity.withUsers.length > 0 && (
          <Text className="text-xs font-bold text-ink-soft">
            {t("stories.with", {
              names: activity.withUsers.map((other) => nameOf({ user: other })).join("、"),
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
          onPress={() => setIndex(current - 1)}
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
          onPress={() => (last ? onDone() : setIndex(current + 1))}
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
