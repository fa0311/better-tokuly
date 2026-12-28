import { useQuery } from "@tanstack/react-query";
import type { HereSpot } from "@tokuly/core/here";
import { type FoundPlace, mayNamePlace, nearbyPlaces, placeEmoji } from "@tokuly/core/places";
import { MapPinned } from "lucide-react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { FilterChip } from "#/components/ui/choice-chips";
import { NotRead } from "#/components/ui/not-read";
import { Spinner } from "#/components/ui/spinner";
import { currentPosition, placeClient, placeKeys, refusedPosition } from "#/features/places/api";
import { GazetteerCredit } from "#/features/places/credit";
import { PickPlaceDialog } from "#/features/places/find-place";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";

interface PlaceChoice {
  key: string;
  label: string;
  spot: HereSpot;
}

/**
 * Where it is: the spot the form was opened at, or without one where the device is and the places
 * around it; and a place looked for with the one finder, which then stands among them.
 */
export function useHerePlace(given: HereSpot | undefined) {
  const { t, i18n } = useTranslation("places");
  const myId = useMe()?.user?.id;
  const [found, setFound] = useState<FoundPlace>();
  const [chosen, choose] = useState<string>();
  // Unread is quiet: `NoPosition` says it, with its own other try.
  const here = useQuery({
    queryKey: ["geo", "device-position"],
    queryFn: currentPosition,
    enabled: !given,
    staleTime: 30_000,
    retry: false,
  });
  const position = given ? undefined : here.data;
  // Unread is quiet: only the name beside "here" is missing.
  const area = useQuery({
    queryKey: position ? placeKeys.reverse(position, i18n.language) : ["geo", "reverse", "none"],
    queryFn: () => placeClient().reverseGeocode({ position: position!, language: i18n.language }),
    enabled: Boolean(position),
    staleTime: 10 * 60_000,
    retry: false,
  });
  const around = useQuery({
    queryKey: placeKeys.search("", position ?? null),
    queryFn: () => placeClient().searchPlaces({ query: "", near: position!, limit: 10 }),
    enabled: Boolean(position),
    staleTime: 60_000,
    retry: false,
  });
  const areaName = area.data?.result?.name;

  const choices: PlaceChoice[] = [
    ...(given ? [{ key: "given", label: `📍 ${given.name ?? t("here.point")}`, spot: given }] : []),
    ...(position
      ? [
          {
            key: "here",
            label: `📍 ${areaName ? t("checkIn.hereNamed", { name: areaName }) : t("checkIn.here")}`,
            spot: position,
          },
        ]
      : []),
    ...(position ? nearbyPlaces(around.data?.results ?? [], position) : [])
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
  ];
  if (found)
    choices.unshift({
      key: "found",
      label: `${found.emoji} ${found.name}`,
      spot: {
        placeId: found.placeId || undefined,
        name: found.name,
        ...found.location,
        named: found.named,
      },
    });
  // Until somebody chooses, the first of what does not wait for a search.
  const current = choices.find(({ key }) => key === chosen) ?? choices[0];
  return {
    choices,
    /** The places around, for when they could not be read. */
    around,
    current,
    choose,
    take: (place: FoundPlace) => {
      setFound(place);
      choose("found");
    },
    /** The name of the area is the gazetteer's. */
    credited: Boolean(areaName),
    device: {
      searching: here.isPending || here.isFetching,
      refused: here.data === null || refusedPosition(here.error),
      retry: () => void here.refetch(),
    },
  };
}

/** The place field; the same height while the place is searched, not found and found. */
export function HerePlaceField({ place }: { place: ReturnType<typeof useHerePlace> }) {
  const { t } = useTranslation("places");
  const [finding, setFinding] = useState(false);
  const { choices, current, choose, take, around, credited, device } = place;
  return (
    <fieldset data-testid="here-place" className="min-w-0">
      <legend className="px-1 text-sm font-bold text-ink-soft">{t("here.where")}</legend>
      <div className="mt-1.5 min-h-18">
        {choices.length === 0 ? (
          <NoPosition {...device} />
        ) : (
          <>
            {/* One line on a phone, so that what is under it stays as the places arrive. */}
            <div className="scrollbar-none flex gap-2 max-sm:overflow-x-auto max-sm:pb-1 sm:flex-wrap">
              {choices.map(({ key, label }) => (
                <FilterChip
                  key={key}
                  active={key === current?.key}
                  onClick={() => choose(key)}
                  className="max-w-full"
                >
                  <span className="truncate">{label}</span>
                </FilterChip>
              ))}
            </div>
            {credited && <GazetteerCredit className="mt-1.5 px-1" />}
            {around.isLoadingError && <NotRead compact query={around} namespace="places" />}
          </>
        )}
      </div>
      <Button
        variant="secondary"
        size="sm"
        className="mt-2"
        icon={<MapPinned className="size-4" />}
        onClick={() => setFinding(true)}
      >
        {t("pick.other")}
      </Button>
      {finding && <PickPlaceDialog onClose={() => setFinding(false)} onPick={take} />}
    </fieldset>
  );
}

/** Stands in for the places: the device is still asked, or it did not say. */
function NoPosition({
  searching,
  refused,
  retry,
}: {
  searching: boolean;
  /** The person, or their browser, does not let us ask. */
  refused: boolean;
  retry(): void;
}) {
  const { t } = useTranslation("places");
  return (
    <div className="flex min-h-18 items-center gap-3 rounded-2xl bg-surface-2 px-4 py-2 text-sm font-bold text-ink-soft">
      {searching ? (
        <p role="status" className="flex items-center gap-3">
          <Spinner className="size-5" />
          {t("checkIn.searching")}
        </p>
      ) : (
        <>
          <p role="alert" className="min-w-0 flex-1 text-balance [word-break:auto-phrase]">
            {refused ? t("checkIn.positionOff") : t("checkIn.noPosition")}
          </p>
          <Button size="sm" variant="secondary" className="shrink-0" onClick={retry}>
            {t("checkIn.searchAgain")}
          </Button>
        </>
      )}
    </div>
  );
}
