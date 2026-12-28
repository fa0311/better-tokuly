import { useQuery } from "@tanstack/react-query";
import { identity, type quest, toMillis } from "@tokuly/api";
import { messageTo } from "@tokuly/core/actions";
import { DEFAULT_TIME_ZONE, zonedDate } from "@tokuly/core/format";
import { profileQuery } from "@tokuly/core/profile";
import { formatDay, questQueries, streakRuns, streakStatus } from "@tokuly/core/quest";
import { router, Stack } from "expo-router";
import { EyeOff, MessageCircle } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { UserFace, UserHandle, UserName, useNameOf } from "#/components/identity";
import { NotRead, notRead, Page, Skeleton } from "#/components/page";
import { useMe } from "#/features/session/store";
import { profileClient } from "#/lib/api";
import { useNow } from "#/lib/clock";
import { useTheme } from "#/lib/theme";
import { chatWith } from "./actions";
import { questClient, useLocalized, useUserBadges } from "./data";
import { BadgeMedal, LevelPill, SectionTitle, TitlePill, useBadgeName } from "./parts";

/**
 * `/quest/u/<handle>`: what a person shows of their quest progress — level, title, showcase, the
 * streak with the viewer — and, for themselves and their friends, every badge they earned.
 */
export function PersonScreen({ handle }: { handle: string }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("quest");
  const { colors } = useTheme();
  const text = useLocalized();
  const zone = useMe()?.timeZone || DEFAULT_TIME_ZONE;
  const now = useNow(60_000);
  // The same query the profile uses: coming from there, the person is already known.
  const person = useQuery(profileQuery(profileClient, handle));
  const profile = person.data?.profile;
  const user = profile?.user;
  const shownQuery = useQuery({
    ...questQueries.profile(questClient, user?.id ?? ""),
    enabled: Boolean(user),
  });
  const badges = useUserBadges(user?.id ?? "", Boolean(user));

  const shown = shownQuery.data;
  if (notRead(person) || notRead(shownQuery) || !user || !shown)
    return (
      <Page>
        <NotRead
          query={user ? shownQuery : person}
          testID="quest-person-failed"
          namespace="quest"
          loading={
            <>
              <Skeleton className="h-44 w-full" />
              <Skeleton className="h-40 w-full" />
            </>
          }
        />
      </Page>
    );

  const isSelf = profile.relationship === identity.Relationship.SELF;
  const isFriend = profile.relationship === identity.Relationship.FRIENDS;
  const name = nameOf({ user });
  const title = text(shown.title?.text);
  const streak = shown.streak;
  const status = streak ? streakStatus(streak, now, zone) : "none";
  const inShowcase = new Set(shown.showcase.map((badge) => badge.key));
  const others =
    isSelf || isFriend
      ? (badges.data?.badges ?? []).filter((badge) => !inShowcase.has(badge.key))
      : [];

  return (
    <Page
      testID="quest-person-screen"
      refresh={() => Promise.all([person.refetch(), shownQuery.refetch(), badges.refetch()])}
    >
      <Stack.Screen options={{ title: t("person.titleOf", { name }) }} />
      <Card className="gap-4 p-5">
        <View className="flex-row items-center gap-4">
          <UserFace user={user} size="lg" outlined />
          <View className="min-w-0 flex-1 gap-1">
            <UserName user={user} size="lg" />
            <UserHandle user={user} />
            {!shown.hidden && (
              <View className="flex-row flex-wrap items-center gap-1.5">
                <LevelPill level={shown.level} />
                {title ? <TitlePill title={title} /> : null}
              </View>
            )}
          </View>
        </View>
        {shown.hidden ? (
          <View className="flex-row items-center gap-2 rounded-2xl bg-surface-2 px-4 py-3">
            <EyeOff size={16} color={colors["ink-soft"]} />
            <Text className="flex-1 text-sm font-bold text-ink-soft">
              {t("person.hidden", { name })}
            </Text>
          </View>
        ) : (
          <Text className="text-sm font-bold text-ink-soft">
            {t("person.badgeCount", { count: shown.badgeCount })}
          </Text>
        )}
        {isSelf && (
          <Button
            testID="quest-person-edit"
            size="sm"
            variant="lime"
            onPress={() => router.push("/quest/showcase")}
          >
            {t("badges.editShowcase")}
          </Button>
        )}
      </Card>

      {streak && streakRuns(streak) && (
        <Card testID="quest-person-streak" className="flex-row items-center gap-3 p-4">
          <Text className="text-4xl leading-[48px]">{status === "expiring" ? "⌛" : "🔥"}</Text>
          <View className="min-w-0 flex-1">
            <Text className="font-black text-ink">
              {t("person.streakDays", { count: streak.days })}
            </Text>
            <Text className="text-sm font-bold text-ink-soft">
              {t(`streaks.status.${status === "expiring" ? "expiringSoon" : status}`, { name })}
            </Text>
          </View>
          {messageTo(user, streak.reach, "app") && (
            <Button
              size="sm"
              icon={<MessageCircle size={16} color={colors["on-brand"]} />}
              onPress={() => void chatWith(user.id)}
            >
              {t("streaks.message")}
            </Button>
          )}
        </Card>
      )}

      {!shown.hidden && (
        <View className="gap-3">
          <SectionTitle title={t("person.showcase")} />
          {shown.showcase.length === 0 ? (
            <Text className="px-1 text-sm font-bold text-ink-soft">
              {isSelf ? t("badges.showcaseEmpty") : t("person.showcaseEmpty")}
            </Text>
          ) : (
            <BadgeGrid badges={shown.showcase} />
          )}
        </View>
      )}
      {!shown.hidden && (isSelf || isFriend) && badges.isLoadingError && (
        <View className="gap-3">
          <SectionTitle title={t("person.allBadges")} aside={t("person.onlyFriends")} />
          <NotRead query={badges} namespace="quest" compact />
        </View>
      )}
      {!shown.hidden && others.length > 0 && (
        <View className="gap-3">
          <SectionTitle title={t("person.allBadges")} aside={t("person.onlyFriends")} />
          <BadgeGrid badges={others} zone={zone} />
        </View>
      )}
    </Page>
  );
}

/** Badges three to a row, each opening its page; with a `zone`, the day each was earned there. */
function BadgeGrid({ badges, zone }: { badges: quest.Badge[]; zone?: string }) {
  const { i18n } = useTranslation("quest");
  const badgeName = useBadgeName();
  return (
    <View className="-m-1 flex-row flex-wrap">
      {badges.map((badge) => {
        const earned =
          zone && badge.earnedAt ? zonedDate(toMillis(badge.earnedAt), zone) : undefined;
        return (
          <View key={badge.key} className="w-1/3 p-1">
            <Pressable
              testID={`quest-person-badge-${badge.key}`}
              accessibilityRole="button"
              accessibilityLabel={badgeName(badge)}
              onPress={() => router.push(`/quest/badges/${encodeURIComponent(badge.key)}`)}
              className="flex-1 items-center gap-2 rounded-2xl border-2 border-line bg-surface px-1 pt-3 pb-2 active:bg-surface-2"
            >
              <BadgeMedal badge={badge} owned size="md" />
              <Text numberOfLines={2} className="text-center text-xs font-bold text-ink">
                {badgeName(badge)}
              </Text>
              {earned && (
                <Text className="text-[10px] font-bold text-ink-faint">
                  {formatDay(earned, i18n.language)}
                </Text>
              )}
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}
