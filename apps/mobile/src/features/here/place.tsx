import { useQuery } from "@tanstack/react-query";
import type { HereSpot } from "@tokuly/core/here";
import {
  type FoundPlace,
  mayNamePlace,
  nearbyPlaces,
  placeEmoji,
  placeKeys,
} from "@tokuly/core/places";
import { MapPinned } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { Button } from "#/components/button";
import { FilterChip } from "#/components/choice-chips";
import { NotRead, Spinner } from "#/components/page";
import { Field } from "#/components/text-field";
import { GazetteerCredit } from "#/features/history/parts";
import { isRecent, placeClient, useDevicePosition } from "#/features/places/data";
import { PickPlaceSheet } from "#/features/places/place-finder";
import { useMe } from "#/features/session/store";
import { useTheme } from "#/lib/theme";

interface PlaceChoice {
  key: string;
  label: string;
  spot: HereSpot;
}

/**
 * Where it is, as on the web: the spot the form was opened at, or without one where the phone is
 * and the places around it; and a place looked for with the one finder, which then stands among them.
 */
export function useHerePlace(given: HereSpot | undefined) {
  const { t, i18n } = useTranslation("places");
  const myId = useMe()?.user?.id;
  const [found, setFound] = useState<FoundPlace>();
  const [chosen, choose] = useState<string>();
  // Asked again every minute: "here" is where the phone is now, not where it was.
  const device = useDevicePosition(!given, 60_000);
  const recent = !given && isRecent(device.data) ? device.data : undefined;
  const position = recent ? { lat: recent.lat, lng: recent.lng } : undefined;
  // Unread is quiet: only the name beside "here" is missing.
  const area = useQuery({
    queryKey: position ? placeKeys.reverse(position, i18n.language) : ["geo", "reverse", "none"],
    queryFn: () => placeClient().reverseGeocode({ position, language: i18n.language }),
    enabled: position !== undefined,
    staleTime: 10 * 60_000,
    retry: false,
  });
  const around = useQuery({
    queryKey: placeKeys.search("", position ?? null),
    queryFn: () => placeClient().searchPlaces({ query: "", near: position, limit: 10 }),
    enabled: position !== undefined,
    staleTime: 60_000,
    retry: false,
  });
  const areaName = area.data?.result?.name;

  const choices: PlaceChoice[] = [
    ...(found
      ? [
          {
            key: "found",
            label: `${found.emoji} ${found.name}`,
            spot: {
              placeId: found.placeId || undefined,
              name: found.name,
              lat: found.location.lat,
              lng: found.location.lng,
              named: found.named,
            },
          },
        ]
      : []),
    ...(given ? [{ key: "given", label: `📍 ${given.name ?? t("here.point")}`, spot: given }] : []),
    ...(position
      ? [
          {
            key: "here",
            label: `📍 ${areaName ? t("checkIn.hereNamed", { name: areaName }) : t("checkIn.here")}`,
            spot: position,
          },
          ...nearbyPlaces(around.data?.results ?? [], position)
            .filter(({ id }) => id !== found?.placeId)
            .map((place) => ({
              key: place.id,
              label: `${placeEmoji(place)} ${place.name}`,
              spot: {
                placeId: place.id,
                name: place.name,
                lat: place.center?.lat ?? 0,
                lng: place.center?.lng ?? 0,
                named: mayNamePlace(place, myId),
              },
            })),
        ]
      : []),
  ];
  return {
    choices,
    /** The places around, for when they could not be read. */
    around,
    // Until somebody chooses, the first of what does not wait for a search.
    current: choices.find(({ key }) => key === chosen) ?? choices[0],
    choose,
    take: (place: FoundPlace) => {
      setFound(place);
      choose("found");
    },
    /** The name of the area is the gazetteer's. */
    credited: Boolean(areaName),
    device: {
      searching: device.isPending,
      asking: device.isFetching,
      retry: () => void device.refetch(),
    },
  };
}

/** The place field: as tall while the phone is asked as when it answered, or did not. */
export function HerePlaceField({ place }: { place: ReturnType<typeof useHerePlace> }) {
  const { t } = useTranslation("places");
  const { colors } = useTheme();
  const [finding, setFinding] = useState(false);
  const { choices, current, choose, take, around, credited, device } = place;
  return (
    <Field label={t("here.where")}>
      <View testID="here-where" className="min-h-[76px] gap-1.5">
        {choices.length > 0 ? (
          <>
            {/* One line: what is under it stays where it is as the places arrive. */}
            <ScrollView
              testID="here-places"
              horizontal
              showsHorizontalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              accessibilityRole="radiogroup"
              contentContainerClassName="gap-2"
            >
              {choices.map(({ key, label }) => (
                <View key={key} className="max-w-[280px]">
                  <FilterChip
                    testID={`here-where-${key}`}
                    accessibilityRole="radio"
                    active={key === current?.key}
                    label={label}
                    onPress={() => choose(key)}
                  />
                </View>
              ))}
            </ScrollView>
            {credited && <GazetteerCredit />}
            {around.isLoadingError && <NotRead compact query={around} namespace="places" />}
          </>
        ) : device.searching ? (
          <Spinner />
        ) : (
          <View className="flex-row items-center gap-3 rounded-2xl bg-danger/10 px-4 py-2">
            <Text
              accessibilityRole="alert"
              className="min-w-0 flex-1 text-sm font-bold text-danger"
            >
              {t("mobile:places.noRecentPosition")}
            </Text>
            <Button
              testID="here-retry-position"
              size="sm"
              variant="secondary"
              loading={device.asking}
              onPress={device.retry}
            >
              {t("common:actions.retry")}
            </Button>
          </View>
        )}
      </View>
      <View className="items-start">
        <Button
          testID="here-find"
          size="sm"
          variant="secondary"
          icon={<MapPinned size={16} color={colors.ink} />}
          onPress={() => setFinding(true)}
        >
          {t("pick.other")}
        </Button>
      </View>
      <PickPlaceSheet visible={finding} onClose={() => setFinding(false)} onPick={take} />
    </Field>
  );
}
