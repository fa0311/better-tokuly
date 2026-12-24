import { useQuery } from "@tanstack/react-query";
import { geo } from "@tokuly/api";
import type { Spot } from "@tokuly/core/happenings";
import { type MapPoint, mapKeys, travelTime } from "@tokuly/core/map";
import { placeKeys } from "@tokuly/core/places";
import { router } from "expo-router";
import { ChevronRight, MapPinned } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ActionTiles } from "#/features/engagement/action-tiles";
import { usePlace } from "#/features/places/data";
import { useFormatDistance } from "#/features/settings/preferences";
import { api } from "#/lib/api";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { placeClient } from "../data";
import { useLocations } from "../locations-store";
import type { TripTarget } from "../trip-sheet";
import { type SpotActions, usePlaceActions, usePointActions } from "./actions";
import { HappenedHere } from "./happened";

const tripClient = () => api().service(geo.TripService);

interface Opens {
  /** Something without a screen of its own plays in this person's reel. */
  onReel(userId: string): void;
}

/** A place of the map: what it is, what can be done there and what happened there; as the web's. */
export function PlaceSpot({ place: handed, onReel }: { place: geo.Place } & Opens) {
  // As the server has it now: saved or not, renamed. What opened the sheet shows until then.
  const place = usePlace(handed.id).data?.place ?? handed;
  const center = place.center ?? handed.center;
  if (!center) return null;
  return <PlaceHere place={place} center={{ lat: center.lat, lng: center.lng }} onReel={onReel} />;
}

function PlaceHere({ place, center, onReel }: { place: geo.Place; center: MapPoint } & Opens) {
  const { t } = useTranslation("map");
  const { colors } = useTheme();
  return (
    <SpotBody
      testID="place-spot"
      title={place.name}
      actions={usePlaceActions(place, center)}
      spot={{ ...center, placeId: place.id, radiusMeters: place.radiusMeters }}
      onReel={onReel}
    >
      <Pressable
        testID={`place-${place.id}`}
        accessibilityRole="link"
        accessibilityLabel={`${place.name} · ${t("spot.page")}`}
        onPress={() => router.push(`/places/${place.id}`)}
        className="-mx-2 h-11 flex-row items-center gap-2 rounded-2xl px-2 active:bg-surface-2"
      >
        <Text numberOfLines={1} className="min-w-0 flex-1 text-sm font-bold text-ink-soft">
          {place.address || t("spot.page")}
        </Text>
        <Travel to={{ case: "placeId", value: place.id }} />
        <ChevronRight size={20} color={colors["ink-soft"]} />
      </Pressable>
    </SpotBody>
  );
}

/** A point of the map somebody pressed, or a link led to. */
export function PointSpot({ point, onReel }: { point: MapPoint } & Opens) {
  const { t, i18n } = useTranslation("map");
  const { data } = useQuery({
    queryKey: placeKeys.reverse(point, i18n.language),
    queryFn: () => placeClient().reverseGeocode({ position: point, language: i18n.language }),
    staleTime: 10 * 60_000,
    retry: false,
  });
  const area = data?.result;
  const name = area?.name || undefined;
  const title = name ?? t("spot.title");
  return (
    <SpotBody
      testID="point-spot"
      title={title}
      actions={usePointActions(point, name, title)}
      spot={point}
      onReel={onReel}
    >
      <View className="h-11 flex-row items-center gap-2">
        <Text
          testID="point-area"
          numberOfLines={1}
          className="min-w-0 flex-1 text-sm font-bold text-ink-soft"
        >
          {[name, area?.region]
            .filter((part, at, all) => part && all.indexOf(part) === at)
            .join("・")}
        </Text>
        <Travel to={{ case: "position", value: point }} />
      </View>
    </SpotBody>
  );
}

/** Before the title of a point's sheet, where a place has its bubble. */
export function PointBubble() {
  const { colors } = useTheme();
  return (
    <View
      className="size-12 items-center justify-center rounded-2xl bg-sky"
      style={sticker(colors, "sm")}
    >
      <MapPinned size={24} color={INK_ON_BRIGHT} />
    </View>
  );
}

/**
 * The inside of both sheets: what can be done first, so that it is in reach on a small phone; one
 * line about the spot, whose room is kept; what happened there, which may be long.
 */
function SpotBody({
  testID,
  title,
  actions: { offers, runs, sheets },
  spot,
  children,
  onReel,
}: {
  testID: string;
  title: string;
  actions: SpotActions;
  spot: Spot;
  children: ReactNode;
} & Opens) {
  return (
    <View testID={testID} className="gap-2 pt-1">
      <ActionTiles offers={offers} about={title} runs={runs} />
      {children}
      <HappenedHere spot={spot} onReel={onReel} />
      {sheets}
    </View>
  );
}

/** How far it is on foot, for who shares where they are. */
function Travel({ to }: { to: TripTarget }) {
  const { t, i18n } = useTranslation("map");
  const formatDistance = useFormatDistance();
  const own = useLocations((state) => state.own !== null);
  const { data } = useQuery({
    queryKey: mapKeys.directions(
      to.case === "position" ? `${to.value.lat},${to.value.lng}` : to.value,
      geo.TravelMode.WALK,
    ),
    queryFn: () =>
      tripClient().getDirections({ destination: { target: to }, mode: geo.TravelMode.WALK }),
    enabled: own,
    staleTime: 60_000,
    retry: false,
  });
  if (!own || !data) return null;
  const time = travelTime(data.durationSeconds, i18n.language);
  return (
    <Text testID="travel-time" className="text-sm font-black text-ink">
      🚶 {data.provider === "estimate" ? t("travel.about", { time }) : time}{" "}
      <Text className="font-bold text-ink-soft">{formatDistance(data.distanceMeters)}</Text>
    </Text>
  );
}
