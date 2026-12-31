import { useQuery } from "@tanstack/react-query";
import { foundPath } from "@tokuly/core/map";
import { type FoundPlace, foundPlaces, placeFinderQuery, placesAtRest } from "@tokuly/core/places";
import { PLACES_ANSWERS } from "@tokuly/core/places/answers";
import type { Href } from "expo-router";
import { Check, LocateFixed, MapPinned } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { useDebounce } from "use-debounce";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { FillsDown, Held } from "#/components/held";
import { IconButton } from "#/components/icon-button";
import { UserFace } from "#/components/identity";
import { EmptyState, NotRead, notRead, Spinner } from "#/components/page";
import { askPermission } from "#/components/permission";
import { Row } from "#/components/row";
import { BackMark } from "#/components/screen-header";
import { ScrollView } from "#/components/scroll-view";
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

  // Asked for by the person: a position that is read again by itself leaves the rows as they are.
  const [locating, setLocating] = useState(false);
  const locate = async () => {
    if (!(await askPermission("location"))) return;
    setLocating(true);
    const { data } = await here.refetch();
    setLocating(false);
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
    // Where one is decides which of one's own comes first, so the rows wait for it instead of changing places.
    if (here.isPending || locating || (position && search.isPending))
      return (
        <Held>
          <Spinner />
        </Held>
      );
    return (
      <View className="gap-4">
        {rest.mine.length > 0 && <Group title={t("tabs.mine")}>{rows(rest.mine)}</Group>}
        <Group title={t("search.nearby")}>
          {!position ? (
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
      <FillsDown>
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
              <ScrollView>{list()}</ScrollView>
            )}
          </View>
        )}
        <GazetteerCredit />
      </FillsDown>
    </View>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-1">
      <View className="px-4">
        <Heading level={4}>{title}</Heading>
      </View>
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
    <Row
      testID={testID}
      leading={
        <View className="size-10 items-center justify-center rounded-xl bg-surface-2">
          <Text className="text-xl">{place.emoji}</Text>
        </View>
      }
      title={place.name}
      note={facts.join(" · ") || " "}
      trailing={
        friendsVisited.length > 0 && (
          <View
            className="flex-row"
            accessibilityLabel={t("search.friendsVisited", { count: friendsVisited.length })}
          >
            {friendsVisited.slice(0, 3).map((friend) => (
              <UserFace link={false} key={friend.id} user={friend} size="xs" />
            ))}
          </View>
        )
      }
      {...(onPick
        ? { onPress: () => onPick(place) }
        : { link: foundPath(place) as Href, leads: true })}
    >
      {onPick && (
        <IconButton
          testID={`${testID}-map`}
          look="bar"
          label={`${place.name} · ${t("map:actions.showOnMap")}`}
          icon={<MapPinned size={20} color={colors["ink-soft"]} />}
          onPress={onShow}
        />
      )}
    </Row>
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
        <Button testID="found-back" variant="ghost" icon={<BackMark size={16} />} onPress={onBack}>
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
          <Heading>{t("pick.title")}</Heading>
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
