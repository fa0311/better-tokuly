import { useMutation, useQueryClient } from "@tanstack/react-query";
import { geo } from "@tokuly/api";
import {
  decodePolyline,
  endTrip,
  startTrip,
  TRAVEL_MODES,
  type TripDestination,
  tripDestinationName,
  tripsOf,
  tripTo,
} from "@tokuly/core/map";
import { MAP_ANSWERS } from "@tokuly/core/map/answers";
import { Bike, Car, ChevronLeft, Footprints, Navigation, Plus, TrainFront } from "lucide-react";
import { type ComponentType, useState } from "react";
import { toast } from "sonner";
import { useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { Choice, ChoiceGroup } from "#/components/ui/choice-chips";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Dialog } from "#/components/ui/dialog";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { SwitchRow } from "#/components/ui/switch";
import { PlaceFinder } from "#/features/places/find-place";
import { useFormatDistance } from "#/features/settings/preferences";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useLocations } from "#/stores/locations";
import { useMe } from "#/stores/session";
import { tripClient, useActiveTrips, useMapWords, useServerNow } from "./data";
import { fitMapToPoints, RouteLine, useMap } from "./map-view";
import { DestinationMarker } from "./pins";
import { SheetSection } from "./sheet";
import { StatusChip } from "./status-chip";
import { useMapUi } from "./ui-store";
import { useEta } from "./use-eta";

export const TRAVEL_ICONS: Record<
  (typeof TRAVEL_MODES)[number]["key"],
  ComponentType<{ className?: string }>
> = { walk: Footprints, bicycle: Bike, drive: Car, transit: TrainFront };

/**
 * Starts a trip ("on my way"). With a `destination` it only asks how; without
 * one it first lets the person search for a place.
 */
export function StartTripDialog({
  open,
  onOpenChange,
  destination: fixed,
  initialMode = geo.TravelMode.WALK,
  onStarted = () => useMapUi.getState().open({ kind: "me", part: "trips" }),
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  destination?: TripDestination;
  initialMode?: geo.TravelMode;
  /** What follows a start: on the map, the list of trips. */
  onStarted?(): void;
}) {
  const _formatDistance = useFormatDistance();
  const { t } = useTranslation("map");
  const queryClient = useQueryClient();
  const [picked, setPicked] = useState<TripDestination | null>(null);
  // Of the search the destination was picked from: another one is looked for from there.
  const [words, setWords] = useState("");
  const [mode, setMode] = useState(initialMode);
  const [notify, setNotify] = useState(true);
  const destination = fixed ?? picked;

  const start = useMutation({
    mutationFn: (to: TripDestination) => startTrip(queryClient, tripClient, { to, mode, notify }),
    onSuccess: () => {
      say(MAP_ANSWERS, "trips.started");
      onOpenChange(false);
      setPicked(null);
      setWords("");
      onStarted();
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "map" })),
  });

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={destination ? t("trips.startTo", { name: destination.name }) : t("trips.whereTo")}
      description={t(
        destination?.target.case === "planId" ? "trips.startLeadPlan" : "trips.startLead",
      )}
      footer={
        destination && (
          <Button
            onClick={() => start.mutate(destination)}
            loading={start.isPending}
            icon={<Navigation className="size-4" />}
          >
            {t("trips.start")}
          </Button>
        )
      }
    >
      {!destination ? (
        // Its room is there before its code is.
        <div className="min-h-[25.25rem]">
          <PlaceFinder
            initialWords={words}
            onWords={setWords}
            onPick={(place) => setPicked(tripTo(place))}
          />
        </div>
      ) : (
        <div className="space-y-4">
          {!fixed && (
            <Button
              size="sm"
              variant="ghost"
              icon={<ChevronLeft className="size-4 rtl:scale-x-[-1]" />}
              onClick={() => setPicked(null)}
            >
              {t("trips.changeDestination")}
            </Button>
          )}
          <ChoiceGroup
            label={t("travel.mode")}
            value={mode}
            onChange={setMode}
            className="grid grid-cols-4 gap-2"
          >
            {TRAVEL_MODES.map(({ mode: option, key }) => {
              const Icon = TRAVEL_ICONS[key];
              return (
                <Choice
                  key={key}
                  value={option}
                  className={cn(
                    "pressable flex flex-col items-center gap-1 rounded-2xl py-3 text-xs font-black",
                    mode === option ? "sticker-sm bg-brand text-on-brand" : "bg-surface-2",
                  )}
                >
                  <Icon className="size-5" />
                  {t(`travel.${key}`)}
                </Choice>
              );
            })}
          </ChoiceGroup>
          <SwitchRow
            label={t("trips.notify")}
            hint={t("trips.notifyHint")}
            checked={notify}
            onChange={setNotify}
          />
        </div>
      )}
    </Dialog>
  );
}

/** The routes and destinations of the trips I may see, drawn on the map. */
export function TripLayer() {
  const words = useMapWords();
  // Unread is quiet: the status line says it (`UnreadStatus`).
  const { data: trips } = useActiveTrips();
  const myId = useMe()?.user?.id;
  return (
    <>
      {(trips ?? []).map((trip) => {
        const mine = trip.user?.id === myId;
        const destination = trip.destination?.resolved;
        return (
          <TripOnMap
            key={trip.id}
            id={trip.id}
            polyline={trip.routePolyline}
            mine={mine}
            destination={
              destination ? { ...destination, name: tripDestinationName(trip, words) } : undefined
            }
          />
        );
      })}
    </>
  );
}

function TripOnMap({
  id,
  polyline,
  mine,
  destination,
}: {
  id: string;
  polyline: string;
  mine: boolean;
  destination?: { lat: number; lng: number; name: string };
}) {
  return (
    <>
      {polyline && (
        <RouteLine
          id={`trip-${id}`}
          polyline={polyline}
          color={mine ? "#7c5cff" : "#38bdf8"}
          dashed={!mine}
        />
      )}
      {destination && (
        <DestinationMarker lat={destination.lat} lng={destination.lng} label={destination.name} />
      )}
    </>
  );
}

/** The trips that concern me: my own, and friends on their way to me. */
export function TripStatus() {
  const nameOf = useNameOf();
  const { t } = useTranslation("map");
  const words = useMapWords();
  const { data: trips } = useActiveTrips();
  const myId = useMe()?.user?.id;
  const now = useServerNow(20_000);
  const eta = useEta();
  const open = useMapUi((state) => state.open);
  return tripsOf(trips, myId).concerning.map((trip) => {
    const text =
      trip.user?.id === myId
        ? t("trips.chipMine", { place: tripDestinationName(trip, words) })
        : t("trips.chipComing", { name: nameOf({ user: trip.user }) });
    const time = eta(trip, now);
    return (
      <StatusChip
        key={trip.id}
        data-testid="trip-chip"
        icon={<Navigation className="size-3.5 shrink-0 text-brand" />}
        label={time ? `${text} · ${time.left}` : text}
        onClick={() => open({ kind: "me", part: "trips" })}
      />
    );
  });
}

/** The list of trips: mine with its controls, friends' with their ETA. */
export function TripsPart() {
  const nameOf = useNameOf();
  const formatDistance = useFormatDistance();
  const { t } = useTranslation("map");
  const words = useMapWords();
  const map = useMap();
  const queryClient = useQueryClient();
  const read = useActiveTrips();
  const trips = read.data;
  const myId = useMe()?.user?.id;
  const now = useServerNow(20_000);
  const eta = useEta();
  const [starting, setStarting] = useState(false);
  const [ending, setEnding] = useState<geo.Trip | null>(null);

  const end = useMutation({
    mutationFn: (trip: geo.Trip) => endTrip(queryClient, tripClient, trip),
    onSuccess: () => {
      say(MAP_ANSWERS, "trips.ended");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "map" })),
  });

  const show = (trip: geo.Trip) => {
    const points = decodePolyline(trip.routePolyline).map(([lng, lat]) => ({ lat, lng }));
    const traveller =
      trip.user?.id === myId
        ? useLocations.getState().own
        : useLocations.getState().friends[trip.user?.id ?? ""]?.position;
    if (traveller) points.push({ lat: traveller.lat, lng: traveller.lng });
    if (trip.destination?.resolved) points.push(trip.destination.resolved);
    fitMapToPoints(map, points);
  };

  const { mine, others } = tripsOf(trips, myId);

  const card = (trip: geo.Trip) => {
    const time = eta(trip, now);
    const isMine = trip.user?.id === myId;
    const mode = TRAVEL_MODES.find((entry) => entry.mode === trip.mode);
    const Icon = TRAVEL_ICONS[mode?.key ?? "walk"];
    return (
      <li key={trip.id} data-testid="trip-card" className="rounded-2xl bg-surface-2 p-3">
        <button
          type="button"
          onClick={() => show(trip)}
          className="flex w-full items-center gap-3 text-left"
        >
          <Avatar user={trip.user} size="md" outlined />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-black">
              {isMine
                ? t("trips.toPlace", { place: tripDestinationName(trip, words) })
                : t("trips.friendTo", {
                    name: nameOf({ user: trip.user }),
                    place: tripDestinationName(trip, words),
                  })}
            </span>
            <span className="flex items-center gap-1.5 text-xs font-bold text-ink-soft">
              <Icon className="size-3.5" />
              {time ? t("trips.eta", { left: time.left, clock: time.clock }) : t("trips.noEta")}
              {trip.distanceRemainingMeters > 0 && (
                <span>· {formatDistance(trip.distanceRemainingMeters)}</span>
              )}
            </span>
          </span>
        </button>
        {isMine && (
          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-ink-faint">
              {trip.destination?.target.case === "planId"
                ? t("trips.sharedWithPlan")
                : trip.sharedWithUserIds.length
                  ? t("trips.sharedWithSome", { count: trip.sharedWithUserIds.length })
                  : t("trips.sharedWithAll")}
            </span>
            <Button size="sm" variant="secondary" onClick={() => setEnding(trip)}>
              {t("trips.end")}
            </Button>
          </div>
        )}
      </li>
    );
  };

  const start = (
    <Button
      block
      variant="lime"
      icon={<Plus className="size-4" />}
      onClick={() => setStarting(true)}
    >
      {t("trips.new")}
    </Button>
  );

  return (
    <div data-testid="trips-panel">
      {notRead(read) ? (
        <div className="space-y-3">
          <NotRead compact query={read} namespace="map" loading={<Skeleton className="h-20" />} />
          {read.isLoadingError && start}
        </div>
      ) : (
        <>
          <SheetSection title={t("trips.mine")}>
            {mine.length ? <ul className="space-y-2">{mine.map(card)}</ul> : start}
          </SheetSection>
          <SheetSection title={t("trips.friends")}>
            {others.length ? (
              <ul className="space-y-2">{others.map(card)}</ul>
            ) : (
              <EmptyState
                compact
                emoji="🧭"
                title={t("trips.emptyTitle")}
                body={t("trips.emptyBody")}
              />
            )}
          </SheetSection>
        </>
      )}
      <StartTripDialog open={starting} onOpenChange={setStarting} />
      <ConfirmDialog
        open={ending !== null}
        onOpenChange={(open) => !open && setEnding(null)}
        title={t("trips.endTitle")}
        description={t("trips.endBody")}
        confirmLabel={t("trips.end")}
        send={async () => ending && end.mutateAsync(ending)}
      />
    </div>
  );
}
