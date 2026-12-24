import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { geo, toMillis } from "@tokuly/api";
import { mapKeys } from "@tokuly/core/map";
import { formatterLocale } from "@tokuly/i18n/language";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { SwitchRow } from "#/components/form-rows";
import { Sheet } from "#/components/sheet";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { api } from "#/lib/api";
import { useNow } from "#/lib/clock";
import { errorMessage } from "#/lib/errors";

const tripClient = () => api().service(geo.TripService);

const MODES = [
  { mode: geo.TravelMode.WALK, key: "walk" },
  { mode: geo.TravelMode.BICYCLE, key: "bicycle" },
  { mode: geo.TravelMode.DRIVE, key: "drive" },
  { mode: geo.TravelMode.TRANSIT, key: "transit" },
] as const;

/** Where to: a friend, a place of the directory, or a point. */
export type TripTarget =
  | Extract<NonNullable<geo.Destination["target"]>, { case: "userId" | "placeId" }>
  | { case: "position"; value: { lat: number; lng: number } };

const isTo = (trip: geo.Trip, to: TripTarget): boolean => {
  const target = trip.destination?.target;
  if (target?.case === "position" && to.case === "position")
    return target.value.lat === to.value.lat && target.value.lng === to.value.lng;
  return target?.case === to.case && target?.value === to.value;
};

/**
 * On my way to a friend, a place or a point, as the web's `StartTripDialog`: how I go, whether arriving is told, off.
 * While I am on my way there it says when I will arrive, and ends it.
 */
export function TripSheet({
  visible,
  onClose,
  to,
  name,
}: {
  visible: boolean;
  onClose(): void;
  to: TripTarget;
  name: string;
}) {
  return (
    <Sheet visible={visible} onClose={onClose} testID="trip-sheet">
      {visible && <Trip to={to} name={name} onDone={onClose} />}
    </Sheet>
  );
}

function Trip({ to, name, onDone }: { to: TripTarget; name: string; onDone(): void }) {
  const { t, i18n } = useTranslation("map");
  const queryClient = useQueryClient();
  const myId = useMe()?.user?.id;
  const now = useNow();
  const [mode, setMode] = useState<geo.TravelMode>(geo.TravelMode.WALK);
  const [notify, setNotify] = useState(true);
  // Nothing pushes trips to this query yet: it is read each time the sheet opens.
  const trips = useQuery({
    queryKey: mapKeys.trips,
    queryFn: async () => (await tripClient().listActiveTrips({})).trips,
    staleTime: 0,
  });
  const running = trips.data?.find((trip) => trip.user?.id === myId && isTo(trip, to));

  const change = useMutation({
    mutationFn: () =>
      asAccount(async () => {
        if (running) await tripClient().endTrip({ tripId: running.id });
        else
          await tripClient().startTrip({
            destination: { target: to, name },
            mode,
            notifyOnArrival: notify,
          });
        return true;
      }),
    onSuccess: (done) => {
      if (!done) return;
      toast.success(t(running ? "trips.ended" : "trips.started"));
      onDone();
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "map" })),
    onSettled: () => queryClient.invalidateQueries({ queryKey: mapKeys.trips }),
  });

  const eta = toMillis(running?.eta);
  const minutes = Math.max(0, Math.round((eta - now) / 60_000));
  const arrival = !eta
    ? t("trips.noEta")
    : t("trips.eta", {
        left:
          minutes < 1
            ? t("trips.almost")
            : minutes < 60
              ? t("trips.minutesLeft", { count: minutes })
              : t("trips.hoursLeft", { hours: Math.floor(minutes / 60), minutes: minutes % 60 }),
        clock: new Intl.DateTimeFormat(formatterLocale(i18n.language, Intl.DateTimeFormat), {
          hour: "2-digit",
          minute: "2-digit",
        }).format(eta),
      });

  return (
    <View className="gap-4 px-3 pt-1 pb-2">
      <View className="gap-1">
        <Text className="text-xl font-black text-ink">
          {running ? t("trips.toPlace", { place: name }) : t("trips.startTo", { name })}
        </Text>
        <Text testID="trip-lead" className="text-sm text-ink-soft">
          {running ? arrival : t("trips.startLead")}
        </Text>
      </View>
      {!running && (
        <>
          <ChoiceChips
            testID="trip-mode"
            label={t("travel.mode")}
            value={mode}
            onChange={setMode}
            options={MODES.map((option) => ({
              value: option.mode,
              label: t(`travel.${option.key}`),
            }))}
          />
          <SwitchRow
            testID="trip-notify"
            label={t("trips.notify")}
            hint={t("trips.notifyHint")}
            value={notify}
            onChange={setNotify}
          />
        </>
      )}
      <Button
        testID={running ? "trip-end" : "trip-start"}
        size="lg"
        block
        variant={running ? "secondary" : "primary"}
        // Whether a trip there is under way is not known yet: the button waits for it.
        loading={change.isPending || trips.isPending}
        onPress={() => change.mutate()}
      >
        {t(running ? "trips.end" : "trips.start")}
      </Button>
    </View>
  );
}
