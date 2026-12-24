import { type common, type geo, identity, type social, toMillis } from "@tokuly/api";
import { compactAge } from "@tokuly/core/format";
import { isBlurred, pinState } from "@tokuly/core/map";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { ActionTiles } from "#/features/engagement/action-tiles";
import { GhostForFriend, useFriendActions } from "#/features/friends/actions";
import { friendName } from "./data";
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
}: {
  friend: social.Friend | undefined;
  location: geo.FriendLocation | undefined;
  now: number;
}) {
  const { t, i18n } = useTranslation("map");
  const user = friend?.user;
  if (!user) {
    return (
      <View className="gap-1">
        <Text className="text-sm text-ink-soft">{t("friend.goneBody")}</Text>
      </View>
    );
  }
  const state = location ? pinState(location, now) : null;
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
            <Text className="text-sm font-black text-ink">
              📍 {location.locality || t("friend.somewhere")}
            </Text>
            <Text className="text-xs font-bold text-ink-soft">
              {t("lastSeen", { age: compactAge(i18n, toMillis(location.recordedAt), now) })}
            </Text>
          </>
        )}
        {note && <Text className="text-xs font-bold text-ink-soft">{note}</Text>}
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
      <FriendActions key={user.id} friend={friend} user={user} />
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
function FriendActions({ friend, user }: { friend: social.Friend; user: common.UserSummary }) {
  const { t } = useTranslation("map");
  const name = friendName(friend);
  const { offers, runs, sheets } = useFriendActions(
    { user, name, relationship: identity.Relationship.FRIENDS, reach: friend.reach },
    "mapCard",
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
