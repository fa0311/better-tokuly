import { useQuery } from "@tanstack/react-query";
import { type common, geo, identity, type social, toMillis } from "@tokuly/api";
import { compactAge, deviceTimeZone } from "@tokuly/core/format";
import {
  bumpsQuery,
  directionsQuery,
  distanceTo,
  type FriendMark,
  friendChips,
  friendFacts,
  ghostRuleFor,
  isBlurred,
  pinState,
  placeText,
  placeWords,
  seeEachOther,
  TRAVEL_MODES,
  travelTime,
} from "@tokuly/core/map";
import { tryAgain, unreadBecause } from "@tokuly/core/query";
import { Bike, Car, Footprints, TrainFront } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, Text, useWindowDimensions, View } from "react-native";
import { Heading } from "#/components/block";
import { FillsDown, useHeld } from "#/components/held";
import { NotRead, notRead, Skeleton } from "#/components/page";
import { Row } from "#/components/row";
import { ScrollView } from "#/components/scroll-view";
import { TryingOver } from "#/components/trying-over";
import { ActionTiles } from "#/features/engagement/action-tiles";
import { GhostForFriend, useFriendActions } from "#/features/friends/actions";
import { hrefOf } from "#/features/navigation/destinations";
import { openHref } from "#/features/navigation/tabs-under";
import { useFormatDistance } from "#/features/settings/preferences";
import { useTheme } from "#/lib/theme";
import { BatteryBadge } from "./battery-badge";
import {
  interactionClient,
  tripClient,
  useFriendName,
  useFriendPositions,
  useGhostSettings,
} from "./data";
import { useLocations } from "./locations-store";
import { NudgeRow, ReactionBar } from "./nudge-row";

/**
 * A friend's card: who, how fresh, what they are doing, what I can do with them, how I show myself
 * to them.
 */
export function FriendCard({
  friend,
  location,
  marks = [],
  now,
  onReel,
  onGhost,
}: {
  friend: social.Friend | undefined;
  location: geo.FriendLocation | undefined;
  /** What they are up to now. */
  marks?: readonly FriendMark[];
  now: number;
  /** Plays what they did lately, from the card. */
  onReel(): void;
  /** Opens how everybody sees me. */
  onGhost(): void;
}) {
  const friendName = useFriendName();
  const { t, i18n } = useTranslation("map");
  const formatDistance = useFormatDistance();
  const own = useLocations((state) => state.own);
  const positions = useFriendPositions();
  const { data: ghost } = useGhostSettings();
  const [mode, setMode] = useState(geo.TravelMode.WALK);
  const user = friend?.user;
  const userId = user?.id;
  // Opening somebody's card is a "map view": they see that somebody looked.
  useEffect(() => {
    if (userId)
      interactionClient()
        .recordMapView({ userId })
        .catch(() => undefined);
  }, [userId]);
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
  const status = location?.status ?? friend.status;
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
      {(status?.emoji || status?.text) && (
        <Text numberOfLines={1} className="text-sm text-ink">
          {[status.emoji, status.text].filter(Boolean).join(" ")}
        </Text>
      )}
      <FriendFacts key={`facts:${user.id}`} marks={marks} location={location} now={now} />
      {!location && notRead(positions) ? (
        <NotRead
          compact
          query={positions}
          namespace="map"
          loading={<Skeleton className="h-10" />}
        />
      ) : (
        <View className="gap-1 rounded-control bg-surface-2 px-4 py-3">
          {location && (
            <View className="flex-row items-center gap-2">
              <Text numberOfLines={1} className="min-w-0 flex-1 text-sm font-black text-ink">
                📍 {placeText(placeWords(location), t, i18n.language) || t("friend.somewhere")}
              </Text>
              {distance !== null && (
                <Text testID="friend-distance" className="text-sm font-black text-ink-soft">
                  {t("distanceAway", { distance: formatDistance(distance) })}
                </Text>
              )}
            </View>
          )}
          {note && <Text className="text-xs font-bold text-ink-soft">{note}</Text>}
          {/* The server answers for two who see each other, and from a place that is known. */}
          {mutual && own && <TravelLine userId={user.id} mode={mode} onMode={setMode} />}
        </View>
      )}
      <FriendActions key={user.id} friend={friend} user={user} mode={mode} onReel={onReel} />
      <FillsDown>
        <BumpHistory userId={user.id} now={now} />
        <View className="gap-1.5">
          <Heading
            level={4}
            action={
              <Pressable
                testID="friend-ghost-settings"
                accessibilityRole="button"
                hitSlop={12}
                onPress={onGhost}
                className="rounded-full px-2 py-1 active:bg-surface-2"
              >
                <Text className="text-xs font-bold text-ink-soft">{t("ghost.openSettings")}</Text>
              </Pressable>
            }
          >
            {t("ghost.forThisFriend", { name: friendName(friend) })}
          </Heading>
          <GhostForFriend userId={user.id} name={friendName(friend)} />
        </View>
      </FillsDown>
    </View>
  );
}

/**
 * What they are up to and how they are, in one line that scrolls sideways (`friendChips`). It has its room
 * whatever is in it, so a mark that comes or goes moves nothing of the card.
 */
function FriendFacts({
  marks,
  location,
  now,
}: {
  marks: readonly FriendMark[];
  location: geo.FriendLocation | undefined;
  now: number;
}) {
  const { i18n } = useTranslation("map");
  const { fontScale } = useWindowDimensions();
  const facts = location ? friendFacts(i18n, location, now, deviceTimeZone()) : [];
  const [before, setBefore] = useState<readonly string[]>([]);
  const chips = friendChips(marks, facts, before);
  const ids = chips.map(({ id }) => id);
  if (ids.join() !== before.join()) setBefore(ids);
  return (
    <ScrollView
      testID="friend-facts"
      horizontal
      showsHorizontalScrollIndicator={false}
      // To the card's edges, as a shelf.
      className="-mx-4 grow-0"
      style={{ height: Math.ceil(8 + 16 * fontScale) }}
      contentContainerClassName="items-stretch gap-1.5 px-4"
    >
      {chips.map(({ id, text, tone, path }) => (
        <Pressable
          key={id}
          testID={`friend-fact-${id}`}
          disabled={!path}
          accessibilityRole={path ? "link" : undefined}
          hitSlop={{ top: 10, bottom: 10 }}
          onPress={() => path && openHref(hrefOf(path))}
          className={`flex-row items-center gap-1 rounded-full px-3 active:opacity-70 ${FACT_TONES[tone].box}`}
        >
          {id === "battery" && location?.batteryPercent !== undefined && (
            <BatteryBadge percent={location.batteryPercent} charging={location.charging} />
          )}
          <Text className={`text-xs font-bold ${FACT_TONES[tone].text} ${path ? "underline" : ""}`}>
            {text}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const FACT_TONES = {
  plain: { box: "bg-surface-2", text: "text-ink-soft" },
  warn: { box: "bg-danger/15", text: "text-danger" },
  good: { box: "bg-mint/40", text: "text-ink" },
} as const;

/** Where and when the two bumped last. */
function BumpHistory({ userId, now }: { userId: string; now: number }) {
  const { t, i18n } = useTranslation("map");
  const bumps = useQuery(bumpsQuery(interactionClient, userId));
  useHeld(bumps);
  if (notRead(bumps)) return <NotRead compact query={bumps} namespace="map" loading={null} />;
  const { data } = bumps;
  if (data.length === 0) return null;
  return (
    <View testID="friend-bumps" className="gap-1.5">
      <Heading level={4}>{t("bump.history", { count: data[0]?.pairCount ?? data.length })}</Heading>
      {data.map((bump) => (
        <Row
          key={bump.id}
          leading={<Text>⚡</Text>}
          title={bump.placeName || t("bump.somewhere")}
          trailing={
            <Text className="text-sm text-ink-soft">
              {compactAge(i18n, toMillis(bump.createdAt), now)}
            </Text>
          }
        />
      ))}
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
        <Heading level={4}>{t("reactions.title")}</Heading>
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
  mode,
  onMode,
}: {
  userId: string;
  mode: geo.TravelMode;
  onMode(mode: geo.TravelMode): void;
}) {
  const { t, i18n } = useTranslation("map");
  const { colors } = useTheme();
  const formatDistance = useFormatDistance();
  const directions = useQuery(directionsQuery(tripClient, userId, mode));
  const { data, isLoading } = directions;
  const time = data && travelTime(data.durationSeconds, i18n.language);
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
        {unreadBecause(directions) === "failed" ? (
          <Pressable
            testID="travel-retry"
            accessibilityRole="button"
            accessibilityState={{ busy: directions.isFetching }}
            onPress={() => tryAgain([directions])}
            className="h-11 justify-center rounded-full px-2 active:bg-surface-2"
          >
            <TryingOver trying={directions.isFetching} color={colors["word-brand"]}>
              <Text className="text-xs font-black text-brand">{t("common:actions.retry")}</Text>
            </TryingOver>
          </Pressable>
        ) : isLoading ? (
          <ActivityIndicator size="small" color={colors.brand} />
        ) : (
          <Text testID="travel-time" className="text-right text-sm leading-5 font-black text-ink">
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
