import type { common, school } from "@tokuly/api";
import { messageTo } from "@tokuly/core/actions";
import { clock, dayLabel } from "@tokuly/core/school";
import { MessageCircle } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { UserFace, UserName, useNameOf } from "#/components/identity";
import { EmptyState, NotRead, notRead, Skeleton } from "#/components/page";
import { messageFriend } from "#/features/friends/message";
import { PullRefreshControl } from "#/lib/pull-refresh";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { NS, useAccountNow, useFreePeriods, useFriendTimetables } from "./data";
import { Block } from "./parts";

/** 空きコマ: the caller's free periods of the coming week, each with the friends who are free then too. */
export function FreePeriods() {
  const { t, i18n } = useTranslation(NS);
  const sharing = useFriendTimetables();
  const [only, setOnly] = useState<string[]>([]);
  const { date: start } = useAccountNow(60_000);
  const free = useFreePeriods(start, only);
  const people = (sharing.data ?? []).flatMap((item) => (item.user ? [item.user] : []));
  const periods = free.data?.periods ?? [];
  const dates = [...new Set(periods.map((period) => period.date))];
  const notShared = free.data?.notSharedUserIds.length ?? 0;
  const rows = (
    <View className="gap-2">
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-16 w-full" />
    </View>
  );
  return (
    <ScrollView
      testID="school-free"
      contentContainerClassName="gap-4 px-4 pt-4 pb-12"
      refreshControl={
        <PullRefreshControl refresh={() => Promise.all([sharing.refetch(), free.refetch()])} />
      }
    >
      <Text className="rounded-card bg-surface-2 px-4 py-3 text-sm text-ink-soft">
        {t("free.explain")}
      </Text>
      {/* Who to compare with stands over the periods: neither shows before both are known. */}
      {sharing.isPending ? (
        rows
      ) : (
        <>
          {people.length > 0 && <People people={people} only={only} onOnly={setOnly} />}
          {notRead(free) ? (
            <NotRead
              query={free}
              loading={rows}
              namespace={NS}
              compact
              testID="school-free-failed"
            />
          ) : periods.length === 0 ? (
            <EmptyState emoji="🗓️" title={t("free.empty")} body={t("free.emptyBody")} />
          ) : (
            dates.map((date) => (
              <Block
                key={date}
                title={
                  date === start
                    ? t("free.today", { date: dayLabel(date, i18n.language) })
                    : dayLabel(date, i18n.language)
                }
              >
                <View className="gap-1.5">
                  {periods
                    .filter((period) => period.date === date)
                    .map((period) => (
                      <FreePeriod
                        key={period.period}
                        period={period}
                        reach={free.data?.reach ?? {}}
                      />
                    ))}
                </View>
              </Block>
            ))
          )}
          {notShared > 0 && (
            <Text className="px-1 text-xs text-ink-faint">
              {t("free.notShared", { count: notShared })}
            </Text>
          )}
        </>
      )}
    </ScrollView>
  );
}

/** Everybody who shares a timetable, or only some of them. */
function People({
  people,
  only,
  onOnly,
}: {
  people: common.UserSummary[];
  only: string[];
  onOnly(ids: string[]): void;
}) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const everyone = only.length === 0;
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      className="-mx-4 grow-0"
      contentContainerClassName="gap-2 px-4 py-1"
    >
      <Pressable
        testID="free-everyone"
        accessibilityRole="button"
        accessibilityState={{ selected: everyone }}
        onPress={() => onOnly([])}
        className={`h-11 justify-center rounded-full px-4 ${everyone ? "bg-ink" : "bg-surface-2"}`}
        style={everyone ? sticker(colors, "sm") : undefined}
      >
        <Text className={`text-sm font-bold ${everyone ? "text-surface" : "text-ink-soft"}`}>
          {t("free.everyone")}
        </Text>
      </Pressable>
      {people.map((user) => {
        const on = only.includes(user.id);
        return (
          <Pressable
            key={user.id}
            testID={`free-only-${user.handle}`}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            onPress={() => onOnly(on ? only.filter((id) => id !== user.id) : [...only, user.id])}
            className={`h-11 flex-row items-center gap-1.5 rounded-full pr-3 pl-1.5 ${on ? "bg-lime" : "bg-surface-2"}`}
            style={on ? sticker(colors, "sm") : undefined}
          >
            <UserFace user={user} size="xs" link={false} />
            <UserName user={user} link={false} />
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

function FreePeriod({
  period,
  reach,
}: {
  period: school.FreePeriod;
  reach: Record<string, common.PersonReach>;
}) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const together = period.freeFriends.length > 0;
  return (
    <View
      testID={`free-${period.date}-${period.period}`}
      className={`flex-row items-center gap-3 rounded-2xl px-3 py-2.5 ${together ? "bg-surface" : "bg-surface-2"}`}
      style={together ? sticker(colors, "sm") : undefined}
    >
      <View className="w-[76px] items-center">
        <Text className="font-black text-ink">{t("day.period", { period: period.period })}</Text>
        <Text numberOfLines={1} className="text-[11px] font-bold text-ink-faint">
          {clock(period.startMinute)}〜{clock(period.endMinute)}
        </Text>
      </View>
      <View className="flex-1 flex-row flex-wrap gap-1.5">
        {together ? (
          period.freeFriends.map((user) => (
            <FreeFriend key={user.id} user={user} reach={reach[user.id]} />
          ))
        ) : (
          <Text className="text-sm font-bold text-ink-faint">{t("free.alone")}</Text>
        )}
      </View>
      {period.betweenClasses && (
        <Text
          className="overflow-hidden rounded-full bg-sun px-2 py-0.5 text-[11px] font-black"
          style={{ color: INK_ON_BRIGHT }}
        >
          {t("free.between")}
        </Text>
      )}
    </View>
  );
}

/** A friend who is free in the same period; pressed, their conversation, where they take messages. */
function FreeFriend({
  user,
  reach,
}: {
  user: common.UserSummary;
  reach: common.PersonReach | undefined;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const open = messageTo(user, reach, "app");
  return (
    <Pressable
      testID={`free-friend-${user.handle}`}
      disabled={!open}
      accessibilityRole={open ? "button" : undefined}
      accessibilityLabel={open ? t("free.message", { name: nameOf({ user }) }) : nameOf({ user })}
      hitSlop={4}
      onPress={() => void messageFriend(user.id)}
      className="h-9 max-w-full flex-row items-center gap-1.5 rounded-full bg-brand-soft pr-2.5 pl-1 active:opacity-70"
    >
      <UserFace user={user} size="xs" link={false} />
      <View className="shrink">
        <UserName user={user} link={false} />
      </View>
      {open && <MessageCircle size={14} color={colors["ink-soft"]} />}
    </Pressable>
  );
}
