import { useQuery } from "@tanstack/react-query";
import { type common, geo, identity, type social, toMillis } from "@tokuly/api";
import { compactAge } from "@tokuly/core/format";
import {
  directionsQuery,
  distanceTo,
  ghostRuleFor,
  isBlurred,
  pinState,
  placeText,
  placeWords,
  seeEachOther,
  TRAVEL_MODES,
  travelTime,
} from "@tokuly/core/map";
import { Bike, Car, Footprints, TrainFront } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { ActionTiles } from "#/features/engagement/action-tiles";
import { GhostForFriend, useFriendActions } from "#/features/friends/actions";
import { useFormatDistance } from "#/features/settings/preferences";
import { useTheme } from "#/lib/theme";
import { tripClient, useFriendName, useGhostSettings } from "./data";
import { useLocations } from "./locations-store";
import { NudgeRow, ReactionBar } from "./nudge-row";
import { ACTIVITY_KEYS } from "./pin-label";

/**
 * A friend's card: who, how fresh, what they are doing, what I can do with them, how I show myself
 * to them.
 */
export function FriendCard({
  friend,
  location,
  now,
  onReel,
}: {
  friend: social.Friend | undefined;
  location: geo.FriendLocation | undefined;
  now: number;
  /** Plays what they did lately, from the card. */
  onReel(): void;
}) {
  const friendName = useFriendName();
  const { t, i18n } = useTranslation("map");
  const formatDistance = useFormatDistance();
  const own = useLocations((state) => state.own);
  const { data: ghost } = useGhostSettings();
  const [mode, setMode] = useState(geo.TravelMode.WALK);
  const user = friend?.user;
  if (!user) {
    return (
      <View className="gap-1">
        <Text className="text-sm text-ink-soft">{t("friend.goneBody")}</Text>
      </View>
    );
  }
  const state = location ? pinState(location, now) : null;
  const mutual = seeEachOther(location, ghostRuleFor(ghost, user.id, now), now);
  const distance = mutual ? distanceTo(own, location) : null;
  const facts = location
    ? [
        ACTIVITY_KEYS[location.activity] ? t(`activity.${ACTIVITY_KEYS[location.activity]}`) : null,
        location.batteryPercent !== undefined
          ? location.charging
            ? `⚡ ${t("battery", { percent: location.batteryPercent })}`
            : t("battery", { percent: location.batteryPercent })
          : null,
      ].filter(Boolean)
    : [];
  const note = !location
    ? t("friend.noLocation")
    : state === "paused"
      ? t("friend.paused")
      : isBlurred(location)
        ? t("friend.blurred")
        : state === "stale"
          ? t("friend.stale", { age: compactAge(i18n, toMillis(location.recordedAt), now) })
          : null;
  return (
    <View className="gap-3" testID="friend-card">
      <View className="gap-1 rounded-control bg-surface-2 px-4 py-3">
        {location && (
          <>
            <View className="flex-row items-center gap-2">
              <Text numberOfLines={1} className="min-w-0 flex-1 text-sm font-black text-ink">
                📍 {placeText(placeWords(location), t) || t("friend.somewhere")}
              </Text>
              {distance !== null && (
                <Text testID="friend-distance" className="text-sm font-black text-ink-soft">
                  {t("distanceAway", { distance: formatDistance(distance) })}
                </Text>
              )}
            </View>
            <Text className="text-xs font-bold text-ink-soft">
              {t("lastSeen", { age: compactAge(i18n, toMillis(location.recordedAt), now) })}
            </Text>
          </>
        )}
        {note && <Text className="text-xs font-bold text-ink-soft">{note}</Text>}
        {/* Of who is seen precisely; its line is there before one's own position is. */}
        {location && state !== "paused" && !isBlurred(location) && (
          <TravelLine
            userId={user.id}
            reachable={mutual && own !== null}
            mode={mode}
            onMode={setMode}
          />
        )}
      </View>
      {facts.length > 0 && (
        <View className="flex-row flex-wrap gap-1.5">
          {facts.map((fact) => (
            <Text
              key={fact}
              className="rounded-full border border-line bg-surface px-2 py-1 text-xs font-bold text-ink"
            >
              {fact}
            </Text>
          ))}
        </View>
      )}
      <FriendActions key={user.id} friend={friend} user={user} mode={mode} onReel={onReel} />
      <View className="gap-1.5">
        <Text className="text-xs font-black text-ink-soft">
          {t("ghost.forThisFriend", { name: friendName(friend) })}
        </Text>
        <GhostForFriend userId={user.id} name={friendName(friend)} />
      </View>
    </View>
  );
}

/** The friend's actions of `@tokuly/core/actions`: the bar to throw things, the pokes, the tiles. */
function FriendActions({
  friend,
  user,
  mode,
  onReel,
}: {
  friend: social.Friend;
  user: common.UserSummary;
  /** How I would get to them, as chosen beside the travel time. */
  mode: geo.TravelMode;
  onReel(): void;
}) {
  const friendName = useFriendName();
  const { t } = useTranslation("map");
  const name = friendName(friend);
  const { offers, runs, sheets } = useFriendActions(
    { user, name, relationship: identity.Relationship.FRIENDS, reach: friend.reach },
    "mapCard",
    { reel: onReel },
    mode,
  );
  return (
    <>
      <ActionTiles about={name} offers={offers} runs={runs} />
      <View className="gap-1.5">
        <Text className="text-xs font-black text-ink-soft">{t("reactions.title")}</Text>
        <ReactionBar userIds={[user.id]} />
      </View>
      <NudgeRow user={user} name={name} slots={offers.own} runs={runs} />
      {sheets}
    </>
  );
}

const TRAVEL_ICONS = { walk: Footprints, bicycle: Bike, drive: Car, transit: TrainFront } as const;

/** How long it takes to get to them, one way of going at a time. */
function TravelLine({
  userId,
  reachable,
  mode,
  onMode,
}: {
  userId: string;
  /** The two see each other, and where I am is known: the server answers. */
  reachable: boolean;
  mode: geo.TravelMode;
  onMode(mode: geo.TravelMode): void;
}) {
  const { t, i18n } = useTranslation("map");
  const { colors } = useTheme();
  const formatDistance = useFormatDistance();
  const { data, isLoading } = useQuery({
    ...directionsQuery(tripClient, userId, mode),
    enabled: reachable,
  });
  const time = data && reachable && travelTime(data.durationSeconds, i18n.language);
  return (
    <View className="h-11 flex-row items-center gap-2">
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={t("travel.mode")}
        className="-ml-2 flex-row"
      >
        {TRAVEL_MODES.map(({ mode: option, key }) => {
          const Icon = TRAVEL_ICONS[key];
          const active = option === mode;
          return (
            <Pressable
              key={key}
              testID={`travel-${key}`}
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
              accessibilityLabel={t(`travel.${key}`)}
              onPress={() => onMode(option)}
              className="size-11 items-center justify-center active:opacity-70"
            >
              {/* A disc of its own: Android draws a colour a view gets later without its corners. */}
              {active && <View className="absolute size-8 rounded-full bg-brand" />}
              <Icon size={16} color={active ? colors["on-brand"] : colors["ink-soft"]} />
            </Pressable>
          );
        })}
      </View>
      <View className="min-w-0 flex-1 items-end">
        {isLoading ? (
          <ActivityIndicator size="small" color={colors.brand} />
        ) : (
          <Text testID="travel-time" numberOfLines={1} className="text-sm font-black text-ink">
            {data && time ? (
              <>
                {data.provider === "estimate" ? t("travel.about", { time }) : time}
                <Text className="text-ink-soft"> {formatDistance(data.distanceMeters)}</Text>
              </>
            ) : (
              <Text className="text-ink-soft">{t("travel.unknown")}</Text>
            )}
          </Text>
        )}
      </View>
    </View>
  );
}
