import { useQuery } from "@tanstack/react-query";
import type { identity } from "@tokuly/api";
import {
  countdownParts,
  daysBetween,
  formatDay,
  freeClock,
  freeExpiry,
  freeWhen,
  hasFreeEnded,
  type PlanDraft,
  planKeys,
  todayYmd,
} from "@tokuly/core/plans";
import { localized } from "@tokuly/core/quest";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { UserFace, useNameOf } from "#/components/identity";
import { hrefOf } from "#/features/navigation/destinations";
import { useNow } from "#/lib/clock";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import type { ProfileSection, ProfileSectionProps } from "#/seams/profile";
import { countdownLook } from "./countdowns/tint";
import { freeClient, usePlanZone } from "./data";
import { useAnswerFree } from "./free/data";
import { FreeFriendSheet } from "./free/friend-sheet";

/**
 * What plans add to a profile, as on the web: "ひま" while the person is free (with "あそぼ！" for
 * their friends), a couple counter both partners chose to show, and the countdowns they pinned.
 * The server decides which of them the viewer may see; nothing is drawn when it sent none.
 */
function ProfilePlans({ profile, ...who }: ProfileSectionProps) {
  const free = profile.cards.find((card) => card.kind === "plans.free");
  const anniversary = profile.cards.find((card) => card.kind === "plans.anniversary");
  const countdowns = profile.cards.filter((card) => card.kind === "plans.countdown");
  if (!free && !anniversary && countdowns.length === 0) return null;
  return (
    <View testID="profile-plans" className="gap-3">
      {free && <FreeCard card={free} {...who} />}
      {anniversary && <AnniversaryCard card={anniversary} />}
      {countdowns.map((card) => (
        <CountdownLine key={card.data.countdown_id} card={card} />
      ))}
    </View>
  );
}

function AnniversaryCard({ card }: { card: identity.ProfileCard }) {
  const { t, i18n } = useTranslation("plans");
  const { colors } = useTheme();
  return (
    <Pressable
      testID="profile-anniversary"
      accessibilityRole="link"
      onPress={() => router.push(hrefOf(card.path) as never)}
      className="flex-row items-center gap-3 rounded-card bg-pink p-4"
      style={sticker(colors, "sm")}
    >
      <Text className="text-3xl leading-10">{card.emoji || "💞"}</Text>
      <View className="min-w-0 flex-1">
        <Text numberOfLines={1} className="font-black text-white">
          {localized(card.title, i18n.language) || t("anniv.couple")}
        </Text>
        <Text numberOfLines={1} className="text-sm font-bold text-white">
          {localized(card.text, i18n.language)}
        </Text>
      </View>
      {card.data.days ? (
        <Text className="font-black text-white">
          <Text className="text-3xl">{card.data.days}</Text>{" "}
          {t("anniv.daysUnit", { count: Number(card.data.days) })}
        </Text>
      ) : null}
    </Pressable>
  );
}

function CountdownLine({ card }: { card: identity.ProfileCard }) {
  const { i18n } = useTranslation("plans");
  const { colors } = useTheme();
  const zone = usePlanZone();
  const id = card.data.countdown_id ?? "";
  // Counted here, so the number is right for whoever is looking, today.
  const daysLeft = card.data.date
    ? daysBetween(todayYmd(zone), card.data.date)
    : Number(card.data.days_left ?? 0);
  const parts = countdownParts(i18n, daysLeft);
  const { fill, ink } = countdownLook(id, daysLeft < 0, colors["ink-soft"]);
  return (
    <Pressable
      testID="profile-countdown"
      accessibilityRole="link"
      onPress={() => router.push(`/plans/countdowns/${id}`)}
      className={`flex-row items-center gap-3 rounded-card p-3.5 ${fill}`}
      style={sticker(colors, "sm")}
    >
      <Text className="text-3xl leading-10">{card.emoji || "⏳"}</Text>
      <View className="min-w-0 flex-1">
        <Text numberOfLines={1} className="font-black" style={{ color: ink }}>
          {localized(card.title, i18n.language)}
        </Text>
        {card.data.date ? (
          <Text numberOfLines={1} className="text-xs font-bold opacity-75" style={{ color: ink }}>
            {formatDay(card.data.date, i18n.language, todayYmd(zone))}
          </Text>
        ) : null}
      </View>
      <Text className="font-black" style={{ color: ink }}>
        {parts.lead} <Text className="text-2xl">{parts.number}</Text> {parts.unit}
      </Text>
    </Pressable>
  );
}

/**
 * "ひま" on a profile. Whether it shows is decided by the card the profile came with (its window)
 * and by the person's status itself, asked for by ID, never by whether they happen to be among the
 * loaded list of friends.
 */
function FreeCard({
  card,
  user,
  isSelf,
}: { card: identity.ProfileCard } & Pick<ProfileSectionProps, "user" | "isSelf">) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("plans");
  const { colors } = useTheme();
  const zone = usePlanZone();
  const now = useNow(15_000);
  const userId = isSelf ? "" : user.id;
  const status = useQuery({
    queryKey: planKeys.freeStatus(userId),
    queryFn: async () => (await freeClient().getFreeStatus({ userId })).status ?? null,
  });
  const answer = useAnswerFree();
  const [opened, setOpened] = useState<{ draft?: PlanDraft }>();
  const [startsAt, endsAt] = [
    Date.parse(card.data.starts_at ?? ""),
    Date.parse(card.data.ends_at ?? ""),
  ];
  // The card says that the person is free; only this answer whether they still are. Its room is kept.
  if (status.isLoading) return <View className="h-20" />;
  // Over by the card's own clock, or ended early since the profile was read.
  if (endsAt <= now || status.data === null) return null;
  const live = status.data && !hasFreeEnded(status.data, now) ? status.data : undefined;
  if (status.data && !live) return null;
  const note = live?.note ?? card.data.note ?? "";
  const areaName = live?.areaName ?? card.data.area_name ?? "";
  const clock = (ms: number) => freeClock(i18n, new Date(ms), zone, now);
  const when = live
    ? `${freeWhen(i18n, live, zone, now)} · ${freeExpiry(i18n, live, now)}`
    : startsAt > now
      ? t("free.from", { time: clock(startsAt) })
      : endsAt > now
        ? t("free.until", { time: clock(endsAt) })
        : "";
  const line = "text-xs font-bold opacity-75";
  const ink = { color: INK_ON_BRIGHT };
  return (
    <View
      testID="profile-free"
      className="min-h-20 flex-row items-center gap-3 rounded-card bg-lime p-4"
      style={sticker(colors, "sm")}
    >
      <UserFace user={user} link={false} outlined />
      <View className="min-w-0 flex-1">
        <Text className="font-black" style={ink}>
          {isSelf ? t("free.mine.now") : t("free.profile", { name: nameOf({ user }) })}
          {areaName ? ` 📍${areaName}` : ""}
        </Text>
        {note ? (
          <Text numberOfLines={1} className="text-sm font-bold" style={ink}>
            「{note}」
          </Text>
        ) : null}
        {when ? (
          <Text numberOfLines={1} className={line} style={ink}>
            {when}
          </Text>
        ) : null}
      </View>
      {isSelf ? (
        <Button
          testID="profile-free-edit"
          size="sm"
          variant="secondary"
          onPress={() => router.push("/plans/free")}
        >
          {t("free.mine.edit")}
        </Button>
      ) : live ? (
        <Button
          testID="profile-free-answer"
          size="sm"
          variant="secondary"
          loading={answer.isPending}
          onPress={() =>
            live.answeredByMe
              ? setOpened({})
              : answer.mutate(
                  { status: live },
                  { onSuccess: (sent) => sent && setOpened({ draft: sent.planDraft }) },
                )
          }
        >
          {live.answeredByMe ? `✓ ${t("free.asoboSent")}` : t("free.asobo")}
        </Button>
      ) : null}
      {opened && live && (
        <FreeFriendSheet status={live} draft={opened.draft} onClose={() => setOpened(undefined)} />
      )}
    </View>
  );
}

export default [
  { id: "plans", slot: "card", order: 10, Component: ProfilePlans },
] satisfies ProfileSection[];
