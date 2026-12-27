import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { geo } from "@tokuly/api";
import {
  activeTripsQuery,
  endTrip,
  isTripTo,
  startTrip,
  TRAVEL_MODES,
  type TripDestination,
  tripPlacesQuery,
  tripsOf,
  tripTo,
} from "@tokuly/core/map";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { useDebounce } from "use-debounce";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { SwitchRow } from "#/components/form-rows";
import { Sheet } from "#/components/sheet";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { useMe } from "#/features/session/store";
import { useFormatDistance } from "#/features/settings/preferences";
import { useNow } from "#/lib/clock";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { placeClient, tripClient } from "./data";
import { useLocations } from "./locations-store";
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

/** Looking for where to go. What is found has its room from the start. */
function WhereTo({ onPick }: { onPick(destination: TripDestination): void }) {
  const { t } = useTranslation("map");
  const { colors } = useTheme();
  const formatDistance = useFormatDistance();
  const own = useLocations((state) => state.own);
  const [query, setQuery] = useState("");
  const [settled] = useDebounce(query.trim(), 300);
  const { data, isFetching } = useQuery(tripPlacesQuery(placeClient, settled, own));
  return (
    <View className="gap-3 px-3 pt-1 pb-2">
      <Text accessibilityRole="header" className="text-xl font-black text-ink">
        {t("trips.whereTo")}
      </Text>
      <TextField
        testID="trip-search"
        label={t("trips.searchLabel")}
        placeholder={t("trips.searchPlaceholder")}
        value={query}
        onChangeText={setQuery}
        maxLength={80}
        returnKeyType="search"
        autoCorrect={false}
        passing
      />
      <ScrollView className="h-64" keyboardShouldPersistTaps="handled">
        {isFetching && !data && <ActivityIndicator className="py-6" color={colors.brand} />}
        {data?.length === 0 && (
          <Text className="py-6 text-center text-sm text-ink-soft">{t("trips.searchEmpty")}</Text>
        )}
        {data?.map((result) => (
          <Pressable
            key={`${result.place?.id}${result.name}${result.position?.lat}`}
            testID="trip-result"
            accessibilityRole="button"
            onPress={() => onPick(tripTo(result))}
            className="min-h-14 flex-row items-center gap-3 rounded-2xl px-3 py-2 active:bg-surface-2"
          >
            <Text className="text-xl">{result.place?.emoji || "📍"}</Text>
            <View className="min-w-0 flex-1">
              <Text numberOfLines={1} className="font-bold text-ink">
                {result.place?.name || result.name}
              </Text>
              {result.address !== "" && (
                <Text numberOfLines={1} className="text-xs text-ink-soft">
                  {result.address}
                </Text>
              )}
            </View>
            {result.distanceMeters !== undefined && (
              <Text className="text-xs font-bold text-ink-soft">
                {formatDistance(result.distanceMeters)}
              </Text>
            )}
          </Pressable>
        ))}
      </ScrollView>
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
  const trips = useQuery(activeTripsQuery(tripClient));
  const running = tripsOf(trips.data, myId).mine.find((trip) => isTripTo(trip, target));

  const change = useMutation({
    // What is done is said with the trip as it was at the press: the list has changed by the answer.
    mutationFn: (ending: geo.Trip | undefined) =>
      ending
        ? endTrip(queryClient, tripClient, ending)
        : startTrip(queryClient, tripClient, { to: destination, mode, notify }),
    onSuccess: (_, ending) => {
      toast.success(t(ending ? "trips.ended" : "trips.started"));
      onDone();
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "map" })),
  });

  return (
    <View className="gap-4 px-3 pt-1 pb-2">
      <View className="gap-1">
        <Text className="text-xl font-black text-ink">
          {running ? t("trips.toPlace", { place: name }) : t("trips.startTo", { name })}
        </Text>
        <Text testID="trip-lead" className="text-sm text-ink-soft">
          {running
            ? (eta(running, now)?.line ?? t("trips.noEta"))
            : t(target.case === "planId" ? "trips.startLeadPlan" : "trips.startLead")}
        </Text>
      </View>
      {!running && (
        <>
          <ChoiceChips
            testID="trip-mode"
            label={t("travel.mode")}
            value={mode}
            onChange={setMode}
            options={TRAVEL_MODES.map((option) => ({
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
