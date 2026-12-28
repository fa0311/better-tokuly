import { useQuery } from "@tanstack/react-query";
import { foundPath } from "@tokuly/core/map";
import { type FoundPlace, foundPlaces, placeFinderQuery, placesAtRest } from "@tokuly/core/places";
import { PLACES_ANSWERS } from "@tokuly/core/places/answers";
import { type Href, router } from "expo-router";
import { ArrowLeft, Check, ChevronRight, LocateFixed, MapPinned } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useDebounce } from "use-debounce";
import { Button } from "#/components/button";
import { UserFace } from "#/components/identity";
import { EmptyState, NotRead, notRead, Spinner } from "#/components/page";
import { askPermission } from "#/components/permission";
import { SearchField } from "#/components/search-field";
import { Sheet } from "#/components/sheet";
import { Nothing } from "#/features/create/nothing";
import { GazetteerCredit } from "#/features/history/parts";
import { PlaceMap } from "#/features/map/place-map";
import { useMe } from "#/features/session/store";
import { useFormatDistance } from "#/features/settings/preferences";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { NS, placeClient, useDevicePosition, useMyPlaces } from "./data";

/**
 * The one way to find a place (`@tokuly/core/places`): one field and one kind of row, as the
 * web's. Without words it lists one's own places, then those around. With `onPick` a row is a
 * choice, and its map button shows where it is without leaving what is being written; without it
 * (the 「さがす」 page) a row leads to the map. The phone's position is used only where the app may
 * know it already; the button for what is near asks.
 */
export function PlaceFinder({
  onPick,
  forOthers = false,
}: {
  onPick?(place: FoundPlace): void;
  /** What is picked will be read by others (a note, an event): without places only for somebody's friends. */
  forOthers?: boolean;
}) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const myId = useMe()?.user?.id;
  const page = !onPick;
  const [text, setText] = useState("");
  // A search is not sent on every keystroke.
  const [words] = useDebounce(text.trim(), 300);
  const [shown, setShown] = useState<FoundPlace | null>(null);
  // Unread is quiet: its own button asks for the position again.
  const here = useDevicePosition();
  const position = here.data ?? null;
  const found = placeFinderQuery(placeClient, words, position);
  const search = useQuery({ ...found, enabled: found.enabled && !here.isPending });
  const mine = useMyPlaces();
  const results = search.data?.results ?? [];
  const rest = placesAtRest(mine.data?.places ?? [], results, myId, { forOthers });
  const byName = foundPlaces(results, myId, { forOthers });

  const locate = async () => {
    if (!(await askPermission("location"))) return;
    const { data } = await here.refetch();
    if (!data) say(PLACES_ANSWERS, "editor.noPosition");
  };
  const rows = (places: readonly FoundPlace[]) =>
    places.map((place, index) => (
      <FoundRow
        key={place.placeId || `${place.name}:${index}`}
        testID={place.placeId ? `found-${place.placeId}` : `found-area-${index}`}
        place={place}
        onPick={onPick}
        onShow={() => setShown(place)}
      />
    ));

  const list = (): ReactNode => {
    if (words) {
      if (notRead(search)) return <NotRead query={search} namespace={NS} compact={!page} />;
      if (byName.length === 0)
        return (
          <EmptyState emoji="🔍" title={t("search.emptyTitle")} body={t("search.emptyBody")} />
        );
      return rows(byName);
    }
    if (notRead(mine)) return <NotRead query={mine} namespace={NS} compact={!page} />;
    return (
      <View className="gap-4">
        {rest.mine.length > 0 && <Group title={t("tabs.mine")}>{rows(rest.mine)}</Group>}
        <Group title={t("search.nearby")}>
          {here.isFetching && !position ? (
            <Spinner />
          ) : !position ? (
            <View className="items-start px-2">
              <Button
                testID="place-finder-near"
                size="sm"
                variant="secondary"
                icon={<LocateFixed size={16} color={colors.ink} />}
                onPress={() => void locate()}
              >
                {t("search.nearMe")}
              </Button>
            </View>
          ) : notRead(search) ? (
            <NotRead query={search} namespace={NS} compact />
          ) : rest.around.length > 0 ? (
            rows(rest.around)
          ) : page && rest.mine.length === 0 ? (
            <Nothing of="placesNearby" />
          ) : (
            <Text className="px-2 py-2 text-sm text-ink-soft">{t("pick.none")}</Text>
          )}
        </Group>
      </View>
    );
  };

  return (
    <View testID="place-finder" className="gap-3">
      <SearchField
        testID="place-finder-search"
        label={t("search.label")}
        placeholder={t("search.placeholder")}
        value={text}
        onChange={(next) => {
          setShown(null);
          setText(next);
        }}
      />
      {page ? (
        <View>{list()}</View>
      ) : (
        // One height whatever is found, so the field stays under the finger.
        <View className="h-80">
          {shown ? (
            <OnMap place={shown} onBack={() => setShown(null)} onPick={() => onPick(shown)} />
          ) : (
            <ScrollView keyboardShouldPersistTaps="handled">{list()}</ScrollView>
          )}
        </View>
      )}
      <GazetteerCredit />
    </View>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-1">
      <Text accessibilityRole="header" className="px-2 text-sm font-black text-ink-soft">
        {title}
      </Text>
      {children}
    </View>
  );
}

function FoundRow({
  testID,
  place,
  onPick,
  onShow,
}: {
  testID: string;
  place: FoundPlace;
  onPick?(place: FoundPlace): void;
  onShow(): void;
}) {
  const { t } = useTranslation([NS, "map"]);
  const { colors } = useTheme();
  const formatDistance = useFormatDistance();
  const { distanceMeters, friendsVisited } = place;
  const facts = [
    place.address,
    distanceMeters === undefined ? "" : formatDistance(distanceMeters),
  ].filter(Boolean);
  return (
    <View className="flex-row items-center">
      <Pressable
        testID={testID}
        accessibilityRole={onPick ? "button" : "link"}
        onPress={() => (onPick ? onPick(place) : router.push(foundPath(place) as Href))}
        className="min-h-14 min-w-0 flex-1 flex-row items-center gap-3 rounded-2xl px-2 py-2 active:bg-surface-2"
      >
        <View className="size-10 items-center justify-center rounded-xl bg-surface-2">
          <Text className="text-xl">{place.emoji}</Text>
        </View>
        <View className="min-w-0 flex-1">
          <Text numberOfLines={1} className="font-bold text-ink">
            {place.name}
          </Text>
          <Text numberOfLines={1} className="text-xs text-ink-soft">
            {facts.join(" · ") || " "}
          </Text>
        </View>
        {friendsVisited.length > 0 && (
          <View
            className="flex-row"
            accessibilityLabel={t("search.friendsVisited", { count: friendsVisited.length })}
          >
            {friendsVisited.slice(0, 3).map((friend) => (
              <UserFace link={false} key={friend.id} user={friend} size="xs" />
            ))}
          </View>
        )}
        {!onPick && <ChevronRight size={20} color={colors["ink-faint"]} />}
      </Pressable>
      {onPick && (
        <Pressable
          testID={`${testID}-map`}
          accessibilityRole="button"
          accessibilityLabel={`${place.name} · ${t("map:actions.showOnMap")}`}
          onPress={onShow}
          className="size-11 items-center justify-center rounded-full active:bg-surface-2"
        >
          <MapPinned size={20} color={colors["ink-soft"]} />
        </Pressable>
      )}
    </View>
  );
}

/** One result on the map, in the list's room: to see where it is before choosing it. */
function OnMap({ place, onBack, onPick }: { place: FoundPlace; onBack(): void; onPick(): void }) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  return (
    <View testID="found-on-map" className="flex-1 justify-between px-1 pb-1">
      <PlaceMap location={place.location} />
      <View>
        <Text numberOfLines={1} className="font-bold text-ink">
          {place.emoji} {place.name}
        </Text>
        <Text numberOfLines={1} className="text-xs text-ink-soft">
          {place.address || " "}
        </Text>
      </View>
      <View className="flex-row justify-between gap-2">
        <Button
          testID="found-back"
          variant="ghost"
          icon={<ArrowLeft size={16} color={colors.ink} />}
          onPress={onBack}
        >
          {t("common:actions.back")}
        </Button>
        <Button
          testID="found-choose"
          icon={<Check size={16} color={colors["on-brand"]} />}
          onPress={onPick}
        >
          {t("pick.choose")}
        </Button>
      </View>
    </View>
  );
}

/** The finder over a form, closing with the choice. */
export function PickPlaceSheet({
  visible,
  onPick,
  onClose,
  forOthers = false,
}: {
  visible: boolean;
  onPick(place: FoundPlace): void;
  onClose(): void;
  forOthers?: boolean;
}) {
  const { t } = useTranslation(NS);
  return (
    <Sheet visible={visible} onClose={onClose} testID="pick-place">
      {visible && (
        <View className="gap-3 px-3 pt-1 pb-2">
          <Text accessibilityRole="header" className="text-lg font-black text-ink">
            {t("pick.title")}
          </Text>
          <PlaceFinder
            forOthers={forOthers}
            onPick={(place) => {
              onPick(place);
              onClose();
            }}
          />
        </View>
      )}
    </Sheet>
  );
}
