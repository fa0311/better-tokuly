import { type geo, type social, toMillis } from "@tokuly/api";
import { byDistance, distanceBetween, placeText, placeWords } from "@tokuly/core/map";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { ChoiceChips } from "#/components/choice-chips";
import { UserRow, useNameOf } from "#/components/identity";
import { SearchField } from "#/components/search-field";
import { Nothing } from "#/features/create/nothing";
import { FreeRow } from "#/features/plans/free/strip";
import { useFormatDistance } from "#/features/settings/preferences";
import { BatteryBadge } from "./battery-badge";
import { useLocations } from "./locations-store";
import { pinLabel } from "./pin-label";

/**
 * Friends with a pin are listed freshest first; everyone else follows when
 * this is the full list. The map's markers are left out of the native screen
 * reader tree, so these rows also provide accessible entry points.
 */
export function FriendList({
  friends,
  locations,
  online,
  now,
  ghost,
  includeUnlocated,
  ofGroup = false,
  search,
  onSearch,
  onPick,
}: {
  friends: Record<string, social.Friend>;
  locations: geo.FriendLocation[];
  online: Record<string, boolean>;
  now: number;
  ghost?: geo.GetGhostSettingsResponse;
  includeUnlocated: boolean;
  /** Only the friends in a group chat: what is for all friends is left out. */
  ofGroup?: boolean;
  search: string;
  onSearch(value: string): void;
  onPick(userId: string): void;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("map");
  const formatDistance = useFormatDistance();
  const own = useLocations((locations) => locations.own);
  const [sort, setSort] = useState<"distance" | "recent">("distance");
  const needle = search.trim().normalize("NFKC").toLowerCase().replace(/^@/, "");
  const matches = (userId: string) => {
    const friend = friends[userId];
    return [
      friend?.nickname ?? "",
      nameOf({ user: friend?.user }),
      friend?.user?.handle ?? "",
    ].some((value) => value.normalize("NFKC").toLowerCase().includes(needle));
  };
  const onMap = new Set(locations.map((location) => location.userId));
  const unlocated = includeUnlocated
    ? Object.keys(friends).filter((userId) => !onMap.has(userId))
    : [];
  const locatedMatches = locations
    .filter((location) => matches(location.userId))
    .map((location) => ({
      location,
      distance: distanceBetween(own, location, ghost, now),
    }))
    .sort(
      (a, b) =>
        (sort === "distance" ? byDistance(a, b) : 0) ||
        toMillis(b.location.recordedAt) - toMillis(a.location.recordedAt),
    );
  const unlocatedMatches = unlocated.filter(matches);
  const total = locations.length + unlocated.length;
  const matchingTotal = locatedMatches.length + unlocatedMatches.length;
  const row = (userId: string, location?: geo.FriendLocation, distance?: number | null) => {
    const friend = friends[userId];
    const caption = location
      ? [placeText(placeWords(location), t, i18n.language), pinLabel(location, now)]
          .filter(Boolean)
          .join(" · ")
      : null;
    return (
      <UserRow
        key={userId}
        testID={`map-friend-${friend?.user?.handle ?? userId}`}
        user={friend?.user}
        nickname={friend?.nickname}
        outlined
        online={Boolean(online[userId])}
        hideHandle
        detail={caption ?? undefined}
        onPress={() => onPick(userId)}
      >
        {location?.batteryPercent !== undefined && (
          <BatteryBadge percent={location.batteryPercent} charging={location.charging} />
        )}
        <Text className="min-w-5 text-right text-xs font-bold text-ink-soft">
          {distance == null ? "–" : formatDistance(distance)}
        </Text>
      </UserRow>
    );
  };

  return (
    <View className="gap-1" testID="map-friend-list-content">
      {includeUnlocated && total > 0 && (
        <View className="mb-2 gap-2">
          {!ofGroup && (
            // Who is free right now, and "ひま！" for oneself: it keeps the sheet's margins itself.
            <View className="-mx-4">
              <FreeRow />
            </View>
          )}
          <SearchField
            testID="map-friend-search"
            value={search}
            onChange={onSearch}
            placeholder={t("list.search")}
          />
          <ChoiceChips
            label={t("common:choose.order")}
            testID="map-friend-sort"
            value={sort}
            onChange={setSort}
            options={[
              { value: "distance", label: t("list.byDistance") },
              { value: "recent", label: t("list.byRecent") },
            ]}
          />
        </View>
      )}
      {total === 0 && <Nothing of="mapFriends" />}
      {total > 0 && matchingTotal === 0 && (
        <Text className="px-2 py-4 text-center text-sm text-ink-soft">{t("list.noMatch")}</Text>
      )}
      {locatedMatches.map(({ location, distance }) => row(location.userId, location, distance))}
      {unlocatedMatches.length > 0 && (
        <>
          <View className="px-1 pt-3">
            <Heading level={4}>{t("list.notOnMap")}</Heading>
          </View>
          {unlocatedMatches.map((userId) => row(userId))}
        </>
      )}
    </View>
  );
}
