import { type common, type geo, type social, toMillis } from "@tokuly/api";
import { distanceTo, ghostRuleFor, isBlurred, seeEachOther } from "@tokuly/core/map";
import { called } from "@tokuly/core/text/called";
import { useState } from "react";
import { UserRow, useNameOf } from "#/components/identity";
import { Heading } from "#/components/ui/block";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { NotRead, notRead } from "#/components/ui/not-read";
import { SearchField } from "#/components/ui/search-field";
import { Nothing } from "#/features/create/nothing";
import { FreeRow } from "#/features/plans";
import { useFormatDistance } from "#/features/settings/preferences";
import { useTranslation } from "#/lib/use-translation";
import { useLocations } from "#/stores/locations";
import { useFlyToUser } from "./camera";
import { useFriends, useFriendsById, useGhostSettings, useServerNow } from "./data";
import { usePlaceText } from "./friend-sheet";
import { BatteryBadge, usePinCaption } from "./pins";
import { MapSheet } from "./sheet";
import { useMapUi } from "./ui-store";

interface Entry {
  friend: social.Friend;
  user: common.UserSummary;
  location: geo.FriendLocation | undefined;
  distance: number | null;
  recordedAt: number;
}

function FriendRow({
  entry,
  now,
  onSelect,
}: {
  entry: Entry & { location: geo.FriendLocation };
  now: number;
  onSelect(): void;
}) {
  const formatDistance = useFormatDistance();
  const { t } = useTranslation("map");
  const online = useLocations((state) => state.online[entry.user.id]);
  const caption = usePinCaption(entry.location, now);
  const placeText = usePlaceText();
  const place = placeText(entry.location);
  const blurred = isBlurred(entry.location);
  return (
    <li>
      <UserRow
        data-testid="friend-row"
        user={entry.user}
        nickname={entry.friend.nickname}
        outlined
        online={online}
        hideHandle
        // A long place gives way, never how new it is.
        detail={
          <span className="flex min-w-0">
            {place && <span className="truncate">{place}</span>}
            {caption.text && (
              <span className="shrink-0 whitespace-pre">
                {place && " · "}
                {caption.text}
              </span>
            )}
          </span>
        }
        onClick={onSelect}
        className="px-2 py-2"
      >
        {entry.location.batteryPercent !== undefined && (
          <BatteryBadge
            percent={entry.location.batteryPercent}
            charging={entry.location.charging}
            className="!shadow-none"
          />
        )}
        <span className="shrink-0 text-right text-xs font-black">
          {entry.distance !== null
            ? formatDistance(entry.distance)
            : blurred
              ? t("list.around")
              : "—"}
        </span>
      </UserRow>
    </li>
  );
}

/**
 * Everyone on the map as a list: nearest or most recent first, searchable; a tap flies to the
 * person. `memberIds`: only these, whom a link to the map named (the friends in a group chat).
 */
export function FriendListPanel({ memberIds }: { memberIds?: readonly string[] }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("map");
  const everyone = useFriendsById();
  const friends = memberIds
    ? Object.fromEntries(Object.entries(everyone).filter(([id]) => memberIds.includes(id)))
    : everyone;
  const read = useFriends();
  const locations = useLocations((state) => state.friends);
  const own = useLocations((state) => state.own);
  // Unread is quiet: only a distance hangs on it, and the status line says it.
  const { data: ghost } = useGhostSettings();
  const now = useServerNow(15_000);
  const flyToUser = useFlyToUser();
  const { stack, back, close, push } = useMapUi();
  const [sort, setSort] = useState<"distance" | "recent">("distance");
  const [search, setSearch] = useState("");

  const matches = called(search);
  const entries: Entry[] = Object.values(friends)
    .filter((friend): friend is social.Friend & { user: common.UserSummary } =>
      Boolean(friend.user),
    )
    .filter(({ user, nickname }) => matches(nickname, nameOf({ user }), user.handle))
    .map((friend) => {
      const location = locations[friend.user.id]?.position ? locations[friend.user.id] : undefined;
      // A distance is only honest between two people who see each other precisely.
      const mutual = seeEachOther(location, ghostRuleFor(ghost, friend.user.id, now), now);
      return {
        friend,
        user: friend.user,
        location,
        distance: mutual ? distanceTo(own, location) : null,
        recordedAt: toMillis(location?.recordedAt),
      };
    });
  const located = entries
    .filter((entry): entry is Entry & { location: geo.FriendLocation } => Boolean(entry.location))
    .sort((a, b) =>
      sort === "distance"
        ? (a.distance ?? Number.POSITIVE_INFINITY) - (b.distance ?? Number.POSITIVE_INFINITY) ||
          b.recordedAt - a.recordedAt
        : b.recordedAt - a.recordedAt,
    );
  const hidden = entries.filter((entry) => !entry.location);
  const total = Object.keys(friends).length;

  return (
    <MapSheet
      testId="friend-list"
      // Searching leaves the field where it is typed in.
      tall
      title={t("list.title")}
      subtitle={notRead(read) ? undefined : t("list.count", { shown: located.length, total })}
      onBack={stack.length > 1 ? back : undefined}
      onClose={stack.length > 0 ? close : undefined}
    >
      {notRead(read) ? (
        <NotRead compact query={read} namespace="map" />
      ) : total === 0 ? (
        <Nothing of="mapFriends" />
      ) : (
        <>
          {/* Who is free right now, and "ひま！" for oneself. */}
          {!memberIds && <FreeRow className="pb-3" />}
          <div className="space-y-2 pb-2">
            <SearchField placeholder={t("list.search")} value={search} onChange={setSearch} />
            <ChoiceChips<"distance" | "recent">
              label={t("common:choose.order")}
              options={[
                { value: "distance", label: t("list.byDistance") },
                { value: "recent", label: t("list.byRecent") },
              ]}
              value={sort}
              onChange={setSort}
            />
          </div>
          <ul className="space-y-0.5">
            {located.map((entry) => (
              <FriendRow
                key={entry.user.id}
                entry={entry}
                now={now}
                onSelect={() => {
                  push({ kind: "friend", userId: entry.user.id });
                  flyToUser(entry.user.id);
                }}
              />
            ))}
          </ul>
          {located.length === 0 && hidden.length === 0 && (
            <p className="py-6 text-center text-sm text-ink-soft">{t("list.noMatch")}</p>
          )}
          {hidden.length > 0 && (
            <>
              <Heading level={4} className="mt-4 mb-1 px-2">
                {t("list.notOnMap")}
              </Heading>
              <ul className="space-y-0.5">
                {hidden.map((entry) => (
                  <li key={entry.user.id}>
                    <UserRow
                      user={entry.user}
                      nickname={entry.friend.nickname}
                      hideHandle
                      onClick={() => push({ kind: "friend", userId: entry.user.id })}
                      className="px-2 py-2 opacity-70"
                    />
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </MapSheet>
  );
}
