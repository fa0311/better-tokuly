import { useQuery } from "@tanstack/react-query";
import type { identity } from "@tokuly/api";
import { quoted } from "@tokuly/core/format";
import {
  freeClock,
  freeExpiry,
  freeWhen,
  hasFreeEnded,
  type PlanDraft,
  planKeys,
  profileDayLines,
  todayYmd,
} from "@tokuly/core/plans";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { UserFace, useNameOf } from "#/components/identity";
import { useMe } from "#/features/session/store";
import { useNow } from "#/lib/clock";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import type { ProfileSection, ProfileSectionProps } from "#/seams/profile";
import { freeClient, usePlanZone } from "./data";
import { DayLines } from "./days/day-lines";
import { useAnswerFree } from "./free/data";
import { FreeFriendSheet } from "./free/friend-sheet";

/**
 * What plans add to a profile, as on the web: "ひま" while the person is free (with "あそぼ！" for
 * their friends), and あと◯日, the one card of what they count down to and chose to show: the
 * countdowns they pinned, their exams, a couple counter both partners show. The server decides
 * which of them the viewer may see; nothing is drawn when it sent none.
 */
function ProfilePlans({ profile, ...who }: ProfileSectionProps) {
  const { t, i18n } = useTranslation("plans");
  const { colors } = useTheme();
  const zone = usePlanZone();
  const myId = useMe()?.user?.id;
  const free = profile.cards.find((card) => card.kind === "plans.free");
  const days = profileDayLines(profile.cards, who.isSelf, { i18n, today: todayYmd(zone), myId });
  if (!free && days.length === 0) return null;
  return (
    <View testID="profile-plans" className="gap-3">
      {free && <FreeCard card={free} {...who} />}
      {days.length > 0 && (
        <View className="rounded-card bg-surface pt-3" style={sticker(colors, "sm")}>
          <Text className="px-4 text-sm font-black text-ink">{t("days.title")}</Text>
          <DayLines lines={days} testID="profile-days" />
        </View>
      )}
    </View>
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
    // Drawn by hand: the card of somebody who is free, in its colour.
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
            {quoted(i18n.language, note)}
          </Text>
        ) : null}
        {when ? (
          <Text className={line} style={ink}>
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
