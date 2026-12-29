import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { geo, isNotFound } from "@tokuly/api";
import { type MapPoint, mapKeys, travelTime, wherePath } from "@tokuly/core/map";
import { placeKeys, placeQueries } from "@tokuly/core/places";
import { ChevronRight, MapPinned } from "lucide-react";
import { type ReactNode, useEffect } from "react";
import { ActionTiles } from "#/features/engagement";
import { PlaceBubble } from "#/features/places";
import { useFormatDistance } from "#/features/settings/preferences";
import { useTranslation } from "#/lib/use-translation";
import { useLocations } from "#/stores/locations";
import { placeClient, tripClient } from "../data";
import { MapSheet } from "../sheet";
import { useMapUi } from "../ui-store";
import { type SpotActions, usePlaceActions, usePointActions } from "./actions";
import { HappenedHere } from "./happened";

/**
 * A place of the map: what it is, what can be done there and what happened there. One that was
 * deleted, or is no longer the viewer's to see, closes.
 */
export function PlaceSheet({ place: handed }: { place: geo.Place }) {
  const { t } = useTranslation("map");
  // As the server has it now: saved or not, renamed. What opened the sheet shows until then.
  const { data, error } = useQuery(placeQueries.place(placeClient, handed.id));
  const gone = isNotFound(error);
  useEffect(() => {
    if (gone) useMapUi.getState().close();
  }, [gone]);
  const place = data?.place ?? handed;
  const center = place.center ?? handed.center;
  if (!center) return null;
  return (
    <PlaceSpot
      place={place}
      center={{ lat: center.lat, lng: center.lng }}
      page={
        <Link
          to="/places/$placeId"
          params={{ placeId: place.id }}
          aria-label={`${place.name} · ${t("spot.page")}`}
          className="pressable -mx-2 flex h-11 items-center gap-2 rounded-2xl px-2 text-sm font-bold text-ink-soft hover:bg-surface-2"
        >
          <span className="min-w-0 flex-1 truncate">{place.address || t("spot.page")}</span>
          <Travel to={{ case: "placeId", value: place.id }} />
          <ChevronRight className="size-5 shrink-0" />
        </Link>
      }
    />
  );
}

function PlaceSpot({
  place,
  center,
  page,
}: {
  place: geo.Place;
  center: MapPoint;
  page: ReactNode;
}) {
  return (
    <SpotSheet
      testId="place-sheet"
      title={place.name}
      leading={<PlaceBubble place={place} />}
      address={wherePath({ placeId: place.id }) ?? undefined}
      actions={usePlaceActions(place, center, "mapCard")}
      about={page}
    >
      <HappenedHere spot={{ ...center, placeId: place.id, radiusMeters: place.radiusMeters }} />
    </SpotSheet>
  );
}

/** A point of the map somebody pressed, or a link led to; `called` is the name a search found it by. */
export function PointSheet({ point, called }: { point: MapPoint; called?: string }) {
  const { t, i18n } = useTranslation("map");
  const { data } = useQuery({
    queryKey: placeKeys.reverse(point, i18n.language),
    queryFn: () => placeClient().reverseGeocode({ position: point, language: i18n.language }),
    staleTime: 10 * 60_000,
    retry: false,
  });
  const area = data?.result;
  const name = called ?? (area?.name || undefined);
  return (
    <SpotSheet
      testId="point-sheet"
      title={called ?? t("spot.title")}
      leading={
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-sky text-[#17122b]">
          <MapPinned className="size-6" aria-hidden />
        </span>
      }
      address={wherePath({ location: point }) ?? undefined}
      actions={usePointActions(point, name, name ?? t("spot.title"))}
      about={
        <p className="flex h-11 items-center gap-2 text-sm font-bold text-ink-soft">
          <span className="min-w-0 flex-1 truncate" data-testid="point-area">
            {[area?.name, area?.region]
              .filter((part, at, all) => part && all.indexOf(part) === at)
              .join(" · ")}
          </span>
          <Travel to={{ case: "position", value: point }} />
        </p>
      }
    >
      <HappenedHere spot={point} />
    </SpotSheet>
  );
}

/**
 * The one sheet of both: what can be done first, so that it is in reach however low the sheet
 * rests; one line about the spot, whose room is kept; what happened there, which may be long.
 */
function SpotSheet({
  title,
  leading,
  testId,
  address,
  actions: { offers, runs, dialogs },
  about,
  children,
}: {
  title: string;
  leading: ReactNode;
  testId: string;
  address: string | undefined;
  actions: SpotActions;
  about: ReactNode;
  children: ReactNode;
}) {
  const { stack, back, close } = useMapUi();
  return (
    <MapSheet
      testId={testId}
      title={title}
      leading={leading}
      address={address}
      tall
      onBack={stack.length > 1 ? back : undefined}
      onClose={close}
    >
      <div className="pt-1">
        <ActionTiles offers={offers} about={title} runs={runs} />
      </div>
      <div className="mt-2">{about}</div>
      {children}
      {dialogs}
    </MapSheet>
  );
}

/** How far it is on foot, for who shares where they are. */
function Travel({
  to,
}: {
  to: { case: "placeId"; value: string } | { case: "position"; value: MapPoint };
}) {
  const { t, i18n } = useTranslation("map");
  const formatDistance = useFormatDistance();
  const own = useLocations((state) => state.own !== null);
  const { data } = useQuery({
    queryKey: mapKeys.directions(
      to.case === "placeId" ? to.value : `${to.value.lat},${to.value.lng}`,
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
    <span className="shrink-0 font-black text-ink" data-testid="travel-time">
      <span className="sr-only">{t("travel.walk")} </span>
      <span aria-hidden>🚶 </span>
      {data.provider === "estimate" ? t("travel.about", { time }) : time}
      <span className="ml-1.5 font-bold text-ink-soft">{formatDistance(data.distanceMeters)}</span>
    </span>
  );
}
