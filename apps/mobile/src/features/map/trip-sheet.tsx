import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { geo } from "@tokuly/api";
import {
  activeTripsQuery,
  endTrip,
  isTripTo,
  startTrip,
  TRAVEL_MODES,
  type TripDestination,
  tripsOf,
  tripTo,
} from "@tokuly/core/map";
import { MAP_ANSWERS } from "@tokuly/core/map/answers";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { SwitchRow } from "#/components/form-rows";
import { Section } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { toast } from "#/components/toast";
import { PlaceFinder } from "#/features/places/place-finder";
import { useMe } from "#/features/session/store";
import { useNow } from "#/lib/clock";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { tripClient } from "./data";
import { useEta } from "./use-eta";

/**
 * On my way to a friend, a place or a point, as the web's `StartTripDialog`: how I go, whether arriving is told, off.
 * While I am on my way there it says when I will arrive, and ends it. Without a `destination` it
 * first lets me look for one.
 */
export function TripSheet({
  visible,
  onClose,
  destination,
  mode,
}: {
  visible: boolean;
  onClose(): void;
  destination?: TripDestination;
  /** How to go, chosen before (the friend card's travel times). */
  mode?: geo.TravelMode;
}) {
  return (
    <Sheet visible={visible} onClose={onClose} testID="trip-sheet">
      {visible && <TripForm fixed={destination} mode={mode} onDone={onClose} />}
    </Sheet>
  );
}

function TripForm({
  fixed,
  mode,
  onDone,
}: {
  fixed?: TripDestination;
  mode?: geo.TravelMode;
  onDone(): void;
}) {
  const [picked, setPicked] = useState<TripDestination | null>(null);
  const destination = fixed ?? picked;
  return destination ? (
    <Trip
      destination={destination}
      initialMode={mode}
      onChange={fixed ? undefined : () => setPicked(null)}
      onDone={onDone}
    />
  ) : (
    <WhereTo onPick={setPicked} />
  );
}

/** Looking for where to go. */
function WhereTo({ onPick }: { onPick(destination: TripDestination): void }) {
  const { t } = useTranslation("map");
  return (
    <View className="gap-3 px-3 pt-1 pb-2">
      <Heading>{t("trips.whereTo")}</Heading>
      <PlaceFinder onPick={(place) => onPick(tripTo(place))} />
    </View>
  );
}

function Trip({
  destination,
  initialMode = geo.TravelMode.WALK,
  onChange,
  onDone,
}: {
  destination: TripDestination;
  initialMode?: geo.TravelMode;
  /** Back to looking for one. */
  onChange?(): void;
  onDone(): void;
}) {
  const { t } = useTranslation("map");
  const queryClient = useQueryClient();
  const myId = useMe()?.user?.id;
  const now = useNow();
  const eta = useEta();
  const { name, target } = destination;
  const [mode, setMode] = useState(initialMode);
  const [notify, setNotify] = useState(true);
  // Unread is quiet: a trip can still be started, and the server knows whether one is under way.
  const trips = useQuery(activeTripsQuery(tripClient));
  const running = tripsOf(trips.data, myId).mine.find((trip) => isTripTo(trip, target));

  const change = useMutation({
    // What is done is said with the trip as it was at the press: the list has changed by the answer.
    mutationFn: (ending: geo.Trip | undefined) =>
      ending
        ? endTrip(queryClient, tripClient, ending)
        : startTrip(queryClient, tripClient, { to: destination, mode, notify }),
    onSuccess: (_, ending) => {
      say(MAP_ANSWERS, ending ? "trips.ended" : "trips.started");
      onDone();
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "map" })),
  });

  return (
    <View className="gap-4 px-3 pt-1 pb-2">
      <View className="gap-1">
        <Heading>
          {running ? t("trips.toPlace", { place: name }) : t("trips.startTo", { name })}
        </Heading>
        <Text testID="trip-lead" className="text-sm text-ink-soft">
          {running
            ? (eta(running, now)?.line ?? t("trips.noEta"))
            : t(target.case === "planId" ? "trips.startLeadPlan" : "trips.startLead")}
        </Text>
      </View>
      {!running && (
        <>
          <ChoiceChips
            wrap
            testID="trip-mode"
            label={t("travel.mode")}
            value={mode}
            onChange={setMode}
            options={TRAVEL_MODES.map((option) => ({
              value: option.mode,
              label: t(`travel.${option.key}`),
            }))}
          />
          <Section onSheet>
            <SwitchRow
              testID="trip-notify"
              label={t("trips.notify")}
              hint={t("trips.notifyHint")}
              value={notify}
              onChange={setNotify}
            />
          </Section>
        </>
      )}
      <Button
        testID={running ? "trip-end" : "trip-start"}
        size="lg"
        block
        variant={running ? "secondary" : "primary"}
        // Whether a trip there is under way is not known yet: the button waits for it.
        loading={change.isPending || trips.isPending}
        onPress={() => change.mutate(running)}
      >
        {t(running ? "trips.end" : "trips.start")}
      </Button>
      {onChange && (
        <Button testID="trip-change" variant="ghost" block onPress={onChange}>
          {t("trips.changeDestination")}
        </Button>
      )}
    </View>
  );
}
