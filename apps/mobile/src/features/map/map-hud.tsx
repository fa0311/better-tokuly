import { skipToken, useQuery } from "@tanstack/react-query";
import type { geo, social } from "@tokuly/api";
import { byDistance, distanceTo, ghostRuleFor, pinState, seeEachOther } from "@tokuly/core/map";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { useDebounce } from "use-debounce";
import { UserFace } from "#/components/identity";
import { OfflineLine, useOnline } from "#/components/offline-note";
import { ScrollView } from "#/components/scroll-view";
import { NothingStrip } from "#/features/create/nothing";
import { placeClient } from "#/features/places/data";
import { useFormatDistance } from "#/features/settings/preferences";
import { sticker, useTheme } from "#/lib/theme";
import { useFriendName } from "./data";
import { useLocations } from "./locations-store";

/** Words over the map are read over its own names and lines too, at 4.5 to 1 over the darkest of them. */
const GROUND = "bg-surface/90";

/**
 * The place at the centre of the map; no name before the map is where it opens (`center` is `null`)
 * and the first answer is there, so that nobody reads one that is about to change. Round to keep
 * nearby pans in the same cache entry.
 */
export function MapTitle({
  center,
  zoom,
}: {
  center: readonly [number, number] | null;
  zoom: number;
}) {
  const { t, i18n } = useTranslation("map");
  const { t: common } = useTranslation("common");
  const online = useOnline();
  const precision = zoom >= 12 ? 3 : zoom >= 8 ? 2 : 1;
  const longitude = center && Number(center[0].toFixed(precision));
  const latitude = center && Number(center[1].toFixed(precision));
  const world = zoom < 4.5;
  const lookupCenter = useMemo(
    () =>
      longitude === null || latitude === null
        ? undefined
        : world
          ? null
          : { lng: longitude, lat: latitude },
    [world, longitude, latitude],
  );
  // Several region-end events can follow one gesture or animation. Keep the current heading
  // while they settle and reuse the rounded cell for nearby pans.
  const [settledCenter] = useDebounce(lookupCenter, 250);
  const language = i18n.language;
  const { data, isFetching } = useQuery({
    queryKey: ["geo", "reverse", settledCenter?.lat, settledCenter?.lng, language],
    queryFn: settledCenter
      ? ({ signal }) =>
          placeClient().reverseGeocode({ position: settledCenter, language }, { signal })
      : skipToken,
    staleTime: 10 * 60_000,
    retry: false,
    placeholderData: (previous) => previous,
  });

  const place = settledCenter === null ? undefined : data?.result;
  const waiting = settledCenter === undefined || (isFetching && !place);
  const name =
    settledCenter === null ? t("world") : place?.name || place?.region || common("nav.map");
  const subtitle = place?.region !== name ? place?.region : undefined;
  return (
    <View pointerEvents="none" className="items-start">
      {/* Drawn by hand: the name of the place on the map itself. Each line has a ground as wide as its words. */}
      <Text
        accessibilityRole="header"
        accessibilityLabel={name}
        numberOfLines={1}
        className={`max-w-full rounded-xl px-2.5 text-2xl font-black tracking-tight text-ink ${waiting ? "" : GROUND}`}
      >
        {waiting ? "\u00a0" : name}
      </Text>
      {/* The line is always there; what a place was called when the phone was online waits for it. */}
      <View className="max-w-full justify-center">
        <Text
          numberOfLines={1}
          accessibilityElementsHidden={!subtitle || !online}
          importantForAccessibility={subtitle && online ? "auto" : "no-hide-descendants"}
          className={`rounded-lg px-2.5 text-sm font-bold text-ink-soft ${online && subtitle ? GROUND : ""}`}
        >
          {(online && subtitle) || "\u00a0"}
        </Text>
        <OfflineLine className={`absolute rounded-lg px-2.5 ${GROUND}`} />
      </View>
    </View>
  );
}

/** The web map's row of friends, above the app navigation. */
export function FriendCarousel({
  friends,
  pins,
  online,
  ghost,
  now,
  onPick,
}: {
  friends: Record<string, social.Friend>;
  pins: geo.FriendLocation[];
  online: Record<string, boolean>;
  ghost?: geo.GetGhostSettingsResponse;
  now: number;
  onPick(userId: string): void;
}) {
  const friendName = useFriendName();
  const formatDistance = useFormatDistance();
  const { colors } = useTheme();
  const own = useLocations((locations) => locations.own);
  if (Object.keys(friends).length === 0) {
    return (
      <View className="mx-4 rounded-card bg-surface/90 p-3" style={sticker(colors)}>
        <NothingStrip of="mapFriends" />
      </View>
    );
  }

  const located = pins
    .filter(({ userId }) => friends[userId]?.user)
    .map((location) => ({
      location,
      distance: seeEachOther(location, ghostRuleFor(ghost, location.userId, now), now)
        ? distanceTo(own, location)
        : null,
    }))
    .sort(byDistance);
  if (located.length === 0) return null;
  return (
    <View className="items-center" pointerEvents="box-none">
      <ScrollView
        horizontal
        testID="friend-carousel"
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-3 px-4 py-2"
        className="grow-0"
      >
        {located.map(({ location, distance }) => {
          const { userId } = location;
          const friend = friends[userId];
          const name = friendName(friend);
          return (
            <Pressable
              key={userId}
              testID={`map-carousel-friend-${friend?.user?.handle ?? userId}`}
              accessibilityRole="button"
              accessibilityLabel={name}
              onPress={() => onPick(userId)}
              className={`w-16 items-center gap-1 active:opacity-70 ${pinState(location, now) === "live" ? "" : "opacity-70"}`}
            >
              <UserFace
                link={false}
                user={friend?.user}
                size="lg"
                outlined
                online={Boolean(online[userId])}
              />
              {/* Drawn by hand: how far they are, under their face. */}
              <Text
                numberOfLines={1}
                className="w-full rounded-full bg-surface/90 px-1.5 text-center text-[10px] font-black text-ink"
              >
                {distance === null ? name : formatDistance(distance)}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
