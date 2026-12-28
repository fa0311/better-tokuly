import { GeoJSONSource, Layer, Marker } from "@maplibre/maplibre-react-native";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { geo } from "@tokuly/api";
import {
  decodePolyline,
  endTrip,
  type MapPoint,
  TRAVEL_MODES,
  tripDestinationName,
  tripsOf,
} from "@tokuly/core/map";
import { MAP_ANSWERS } from "@tokuly/core/map/answers";
import {
  Bike,
  Car,
  Footprints,
  type LucideIcon,
  Navigation,
  Plus,
  TrainFront,
} from "lucide-react-native";
import { memo, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Button } from "#/components/button";
import { ConfirmDialog } from "#/components/confirm";
import { UserFace, useNameOf } from "#/components/identity";
import { toast } from "#/components/toast";
import { useMe } from "#/features/session/store";
import { useFormatDistance } from "#/features/settings/preferences";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { sticker, useTheme } from "#/lib/theme";
import { tripClient, useActiveTrips, words } from "./data";
import { LAYERS } from "./happenings";
import { useLocations } from "./locations-store";
import { PanelEmpty, PanelLoading, PanelSection } from "./panel-parts";
import { TripSheet } from "./trip-sheet";
import { useEta } from "./use-eta";

const TRAVEL_ICONS: Record<(typeof TRAVEL_MODES)[number]["key"], LucideIcon> = {
  walk: Footprints,
  bicycle: Bike,
  drive: Car,
  transit: TrainFront,
};

/** The routes and destinations of the trips I may see, drawn on the map under everybody. */
export function TripLayer() {
  const { data: trips } = useActiveTrips();
  const myId = useMe()?.user?.id;
  return (trips ?? []).map((trip) => (
    <TripOnMap key={trip.id} trip={trip} mine={trip.user?.id === myId} />
  ));
}

const ROUND = { "line-cap": "round", "line-join": "round" } as const;

/** Mine in the brand's purple with an edge, a friend's dashed in blue: the web's `RouteLine`. */
const TripOnMap = memo(function TripOnMap({ trip, mine }: { trip: geo.Trip; mine: boolean }) {
  const { colors } = useTheme();
  const { id, routePolyline, destination } = trip;
  const route = useMemo(
    () => ({
      type: "Feature" as const,
      properties: {},
      geometry: { type: "LineString" as const, coordinates: decodePolyline(routePolyline) },
    }),
    [routePolyline],
  );
  const end = destination?.resolved;
  return (
    <>
      {route.geometry.coordinates.length > 1 && (
        <GeoJSONSource id={`trip ${id}`} data={route}>
          <Layer
            id={`trip-casing ${id}`}
            type="line"
            layout={ROUND}
            paint={{ "line-color": "#17122b", "line-width": 8, "line-opacity": mine ? 0.9 : 0 }}
          />
          <Layer
            id={`trip-line ${id}`}
            type="line"
            layout={ROUND}
            paint={{
              "line-color": mine ? "#7c5cff" : "#38bdf8",
              "line-width": 5,
              ...(mine ? {} : { "line-dasharray": [1, 1.6] }),
            }}
          />
        </GeoJSONSource>
      )}
      {end && (
        <Marker
          id={`trip-destination-${id}`}
          lngLat={[end.lng, end.lat]}
          anchor="bottom"
          style={{ zIndex: LAYERS.place }}
        >
          <View testID="trip-destination" pointerEvents="none" className="items-center">
            <View
              className="size-10 items-center justify-center rounded-2xl bg-lime"
              style={sticker(colors, "sm")}
            >
              <Text className="text-xl">🏁</Text>
            </View>
            <View className="mt-1 max-w-40 rounded-full bg-ink px-2.5 py-0.5">
              <Text numberOfLines={1} className="text-[11px] font-black text-surface">
                {tripDestinationName(trip, words)}
              </Text>
            </View>
          </View>
        </Marker>
      )}
    </>
  );
});

/** The trips that concern me, one line of chips over the row of friends: my own, and friends on their way to me. */
export function TripChips({ now, onPress }: { now: number; onPress(): void }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("map");
  const { colors } = useTheme();
  const { data: trips } = useActiveTrips();
  const myId = useMe()?.user?.id;
  const eta = useEta();
  const { concerning } = tripsOf(trips, myId);
  if (concerning.length === 0) return null;
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      className="grow-0"
      contentContainerClassName="gap-2 px-4 py-1"
    >
      {concerning.map((trip) => {
        const time = eta(trip, now);
        const text =
          trip.user?.id === myId
            ? t("trips.chipMine", { place: tripDestinationName(trip, words) })
            : t("trips.chipComing", { name: nameOf({ user: trip.user }) });
        return (
          <Pressable
            key={trip.id}
            testID="trip-chip"
            accessibilityRole="button"
            onPress={onPress}
            className="h-11 max-w-72 flex-row items-center gap-1.5 rounded-full bg-surface px-3 active:opacity-80"
            style={sticker(colors, "sm")}
          >
            <Navigation size={14} color={colors.brand} />
            <Text numberOfLines={1} className="shrink text-xs font-black text-ink">
              {time ? `${text} · ${time.left}` : text}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

/** The list of trips: mine with its controls, friends' with their arrival. */
export function TripsPanel({
  now,
  onShow,
}: {
  now: number;
  /** Brings a trip into view: its way, its end and who is on it. */
  onShow(points: MapPoint[]): void;
}) {
  const { t } = useTranslation("map");
  const queryClient = useQueryClient();
  const { data: trips, isPending } = useActiveTrips();
  const myId = useMe()?.user?.id;
  const [starting, setStarting] = useState(false);
  const [ending, setEnding] = useState<geo.Trip | null>(null);
  const end = useMutation({
    mutationFn: (trip: geo.Trip) => endTrip(queryClient, tripClient, trip),
    onSuccess: () => {
      say(MAP_ANSWERS, "trips.ended");
      setEnding(null);
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "map" })),
  });

  const show = (trip: geo.Trip) => {
    const { own, friends } = useLocations.getState();
    const traveller = trip.user?.id === myId ? own : friends[trip.user?.id ?? ""]?.position;
    const points = [
      ...decodePolyline(trip.routePolyline).map(([lng, lat]) => ({ lat, lng })),
      ...[traveller, trip.destination?.resolved].flatMap((point) =>
        point ? [{ lat: point.lat, lng: point.lng }] : [],
      ),
    ];
    if (points.length > 0) onShow(points);
  };
  const { mine, others } = tripsOf(trips, myId);
  return (
    <View testID="trips-panel" className="gap-4">
      <PanelSection title={t("trips.mine")}>
        {isPending ? (
          <PanelLoading />
        ) : mine.length ? (
          mine.map((trip) => (
            <TripCard
              key={trip.id}
              trip={trip}
              now={now}
              onShow={() => show(trip)}
              onEnd={() => setEnding(trip)}
            />
          ))
        ) : (
          <NewTrip onPress={() => setStarting(true)} />
        )}
      </PanelSection>
      <PanelSection title={t("trips.friends")}>
        {isPending ? (
          <PanelLoading />
        ) : others.length ? (
          others.map((trip) => (
            <TripCard key={trip.id} trip={trip} now={now} onShow={() => show(trip)} />
          ))
        ) : (
          <PanelEmpty emoji="🧭" title={t("trips.emptyTitle")} body={t("trips.emptyBody")} />
        )}
      </PanelSection>
      <TripSheet visible={starting} onClose={() => setStarting(false)} />
      <ConfirmDialog
        testID="trip-end-confirm"
        open={ending !== null}
        onOpenChange={(open) => !open && setEnding(null)}
        title={t("trips.endTitle")}
        description={t("trips.endBody")}
        confirmLabel={t("trips.end")}
        loading={end.isPending}
        onConfirm={() => ending && end.mutate(ending)}
      />
    </View>
  );
}

function NewTrip({ onPress }: { onPress(): void }) {
  const { t } = useTranslation("map");
  return (
    <Button
      testID="trip-new"
      block
      variant="lime"
      icon={<Plus size={16} color="#17122b" />}
      onPress={onPress}
    >
      {t("trips.new")}
    </Button>
  );
}

function TripCard({
  trip,
  now,
  onShow,
  onEnd,
}: {
  trip: geo.Trip;
  now: number;
  onShow(): void;
  /** Mine: ending it. */
  onEnd?(): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("map");
  const { colors } = useTheme();
  const formatDistance = useFormatDistance();
  const time = useEta()(trip, now);
  const place = tripDestinationName(trip, words);
  const Icon = TRAVEL_ICONS[TRAVEL_MODES.find(({ mode }) => mode === trip.mode)?.key ?? "walk"];
  return (
    <View testID="trip-card" className="gap-2 rounded-2xl bg-surface-2 p-3">
      <Pressable
        accessibilityRole="button"
        accessibilityHint={t("actions.showOnMap")}
        onPress={onShow}
        className="min-h-11 flex-row items-center gap-3 active:opacity-70"
      >
        <UserFace link={false} user={trip.user} size="md" outlined />
        <View className="min-w-0 flex-1">
          <Text numberOfLines={2} className="text-sm font-black text-ink">
            {onEnd
              ? t("trips.toPlace", { place })
              : t("trips.friendTo", { name: nameOf({ user: trip.user }), place })}
          </Text>
          <View className="flex-row items-center gap-1.5">
            <Icon size={14} color={colors["ink-soft"]} />
            <Text className="shrink text-xs font-bold text-ink-soft">
              {[
                time?.line ?? t("trips.noEta"),
                trip.distanceRemainingMeters > 0 && formatDistance(trip.distanceRemainingMeters),
              ]
                .filter(Boolean)
                .join(" · ")}
            </Text>
          </View>
        </View>
      </Pressable>
      {onEnd && (
        <View className="flex-row items-center justify-between gap-2">
          <Text className="min-w-0 flex-1 text-xs font-bold text-ink-soft">
            {trip.destination?.target.case === "planId"
              ? t("trips.sharedWithPlan")
              : trip.sharedWithUserIds.length
                ? t("trips.sharedWithSome", { count: trip.sharedWithUserIds.length })
                : t("trips.sharedWithAll")}
          </Text>
          <Button testID="trip-card-end" variant="secondary" onPress={onEnd}>
            {t("trips.end")}
          </Button>
        </View>
      )}
    </View>
  );
}
