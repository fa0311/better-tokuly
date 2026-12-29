import { spaces, toMillis } from "@tokuly/api";
import { audienceOf } from "@tokuly/core/audience";
import { SPACE_FOR } from "@tokuly/core/audience/spaces";
import { formatNumber } from "@tokuly/core/format";
import { roomWhen } from "@tokuly/core/spaces";
import { router } from "expo-router";
import { BellOff, Headphones, Radio } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { UserFace, UserName, useNameOf } from "#/components/identity";
import { useAccountTimeZone, useAccountToday } from "#/features/history/data";
import { sticker, useTheme } from "#/lib/theme";

/** When a room is planned for, on the account's clock. */
export function useRoomWhen(): (ms: number) => string {
  const { i18n } = useTranslation();
  const zone = useAccountTimeZone();
  const today = useAccountToday();
  return (ms) => roomWhen(i18n, ms, zone, today);
}

/** The red mark of a room that is on now. */
export function LiveMark() {
  const { t } = useTranslation("spaces");
  return (
    <View className="flex-row items-center gap-1 self-start rounded-md bg-live px-1.5 py-0.5">
      <Radio size={11} color="#ffffff" />
      <Text className="text-[11px] font-black text-white">{t("live")}</Text>
    </View>
  );
}

/** A row of faces, overlapping a little. */
export function Faces({
  users,
  max = 4,
}: {
  users: spaces.SpaceParticipant["user"][];
  max?: number;
}) {
  return (
    <View className="flex-row">
      {users.slice(0, max).map((user, index) => (
        <View key={user?.id ?? index} style={{ marginLeft: index === 0 ? 0 : -8 }}>
          <UserFace link={false} user={user} size="sm" outlined />
        </View>
      ))}
    </View>
  );
}

/** A room on a list: live or planned, who is on stage, which friends are inside. */
export function SpaceCard({
  space,
  action,
}: {
  space: spaces.Space;
  /** Controls under the card's text (remind me, start). */
  action?: ReactNode;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("spaces");
  const when = useRoomWhen();
  const { colors } = useTheme();
  const live = space.state === spaces.SpaceState.LIVE;
  const friend = space.friendsInside[0];
  return (
    <Pressable
      testID="space-card"
      accessibilityRole="button"
      accessibilityLabel={space.title}
      onPress={() => router.push(`/spaces/${space.id}`)}
      className="gap-3 rounded-card bg-surface p-4"
      style={sticker(colors)}
    >
      <View className="flex-row items-center gap-2">
        {live ? (
          <LiveMark />
        ) : space.state === spaces.SpaceState.SCHEDULED ? (
          <Text className="text-xs font-black text-brand">{when(toMillis(space.scheduledAt))}</Text>
        ) : (
          <Text className="rounded-full bg-surface-2 px-2.5 py-1 text-[11px] font-black text-ink-soft">
            {t(space.state === spaces.SpaceState.CANCELLED ? "state.cancelled" : "state.ended")}
          </Text>
        )}
        <Text className="text-xs font-bold text-ink-soft">
          {t(`audience:who.${audienceOf(SPACE_FOR, space.audience)}.label`)}
        </Text>
      </View>
      <Text numberOfLines={2} className="text-lg leading-6 font-black text-ink">
        {space.title}
      </Text>
      {space.tags.length > 0 && (
        <Text numberOfLines={1} className="text-xs font-bold text-brand">
          {space.tags.map((tag) => `#${tag}`).join("  ")}
        </Text>
      )}
      <View className="flex-row items-center gap-3">
        <Faces users={space.stage.length ? space.stage.map((p) => p.user) : [space.host]} />
        <UserName link={false} user={space.host} size="sm" className="font-bold text-ink-soft" />
        {live ? (
          <View className="flex-row items-center gap-1">
            <Headphones size={14} color={colors["ink-soft"]} />
            <Text className="text-xs font-black text-ink-soft">
              {formatNumber(i18n.language, space.listenerCount)}
            </Text>
          </View>
        ) : space.reminderCount > 0 ? (
          <Text className="text-xs font-bold text-ink-soft">
            {t("scheduled.reminders", { count: space.reminderCount })}
          </Text>
        ) : null}
      </View>
      {friend && (
        <Text className="rounded-full bg-lime/40 px-3 py-1 text-xs font-black text-ink self-start">
          {space.friendsInside.length > 1
            ? t("card.friendsInside", {
                name: nameOf({ user: friend }),
                count: space.friendsInside.length,
              })
            : t("card.friendInside", { name: nameOf({ user: friend }) })}
        </Text>
      )}
      {action && <View className="flex-row flex-wrap gap-2">{action}</View>}
    </Pressable>
  );
}

/** The room of a group on the board: its emoji, who is inside now. */
export function HangoutCard({ hangout }: { hangout: spaces.GroupRoom }) {
  const { t } = useTranslation("spaces");
  const { colors } = useTheme();
  const { inside } = hangout;
  const open = inside.length > 0;
  return (
    <Pressable
      testID="hangout-card"
      accessibilityRole="button"
      accessibilityLabel={hangout.name}
      onPress={() => router.push({ pathname: "/chat/[id]/info", params: { id: hangout.groupId } })}
      className="flex-row items-center gap-3 rounded-card bg-surface p-4"
      style={sticker(colors)}
    >
      <View
        className={`size-14 items-center justify-center rounded-2xl ${open ? "bg-lime" : "bg-surface-2"}`}
      >
        <Text className="text-3xl">{hangout.emoji || "🛋️"}</Text>
      </View>
      <View className="flex-1 gap-1">
        <View className="flex-row items-center gap-1.5">
          <Text numberOfLines={1} className="shrink text-base font-black text-ink">
            {hangout.name}
          </Text>
          {hangout.muted && (
            <BellOff
              size={15}
              color={colors["ink-soft"]}
              accessibilityLabel={t("hangout.mutedLabel")}
            />
          )}
        </View>
        <Text className={`text-xs font-bold ${open ? "text-success" : "text-ink-soft"}`}>
          {open
            ? t("hangouts.inside", { count: inside.length })
            : t("hangouts.nobody", { count: hangout.memberCount })}
        </Text>
      </View>
      {inside.length > 0 && <Faces users={inside.map(({ user }) => user)} max={3} />}
    </Pressable>
  );
}
