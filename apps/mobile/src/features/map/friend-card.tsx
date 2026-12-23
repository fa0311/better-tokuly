import { useQueryClient } from "@tanstack/react-query";
import { common, type geo, identity, type social, toMillis } from "@tokuly/api";
import { offers } from "@tokuly/core/actions";
import { compactAge } from "@tokuly/core/format";
import { ghostRuleFor, isBlurred, pinState } from "@tokuly/core/map";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { nameOf } from "#/components/identity";
import { startCall } from "#/features/chat/calls/session";
import { useOpenDirect } from "#/features/chat/open-direct";
import { ActionTiles } from "#/features/engagement/action-tiles";
import { ReportSheet } from "#/features/engagement/report-sheet";
import { useShareSheet } from "#/features/engagement/share-sheet";
import { messageFriend } from "#/features/friends/relation";
import { friendName, useGhostSettings } from "./data";
import { GhostPick, useSetGhost } from "./ghost";
import { useLocations } from "./locations-store";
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
  const { data: ghost } = useGhostSettings();
  const setGhost = useSetGhost();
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
      <FriendActions user={user} location={location} ghost={ghost} now={now} />
      <View className="gap-1.5">
        <Text className="text-xs font-black text-ink-soft">
          {t("ghost.forThisFriend", { name: friendName(friend) })}
        </Text>
        <GhostPick
          label={t("ghost.forThisFriend", { name: friendName(friend) })}
          current={ghostRuleFor(ghost, user.id, now)}
          onPick={(mode) => setGhost.mutate({ userIds: [user.id], mode, durationSeconds: 0 })}
        />
      </View>
    </View>
  );
}

/** The friend's actions of `@tokuly/core/actions` that the app has a screen for. */
function FriendActions({
  user,
  location,
  ghost,
  now,
}: {
  user: common.UserSummary;
  location: geo.FriendLocation | undefined;
  ghost: geo.GetGhostSettingsResponse | undefined;
  now: number;
}) {
  const queryClient = useQueryClient();
  const own = useLocations((state) => state.own);
  const call = useOpenDirect((id) => void startCall(queryClient, id, false));
  const subject = { type: common.SubjectType.USER, id: user.id };
  const name = nameOf({ user });
  const share = useShareSheet(subject, { title: name });
  const [reporting, setReporting] = useState(false);
  return (
    <>
      <ActionTiles
        about={name}
        offers={offers(
          "friend",
          { id: user.id, handle: user.handle },
          {
            relationship: identity.Relationship.FRIENDS,
            messages: "unknown",
            calls: "unknown",
            location,
            own,
            ghost,
            reel: "unknown",
            now,
          },
          { surface: "mapCard", client: "app" },
        )}
        runs={{
          message: () => void messageFriend(user.id),
          call: () => call.open(user.id),
          share: share.open,
          report: () => setReporting(true),
        }}
      />
      {share.sheet}
      <ReportSheet subject={reporting ? subject : null} onClose={() => setReporting(false)} />
    </>
  );
}
