import { useInfiniteQuery } from "@tanstack/react-query";
import { dayLogQuery } from "@tokuly/core/feed";
import { monthOf, parseDay, shiftDay } from "@tokuly/core/format";
import { lookbackDay, plansOfDay, recapHref } from "@tokuly/core/lookback";
import { replayPath } from "@tokuly/core/map";
import { type FirstRead, unreadBecause } from "@tokuly/core/query";
import { router, Stack } from "expo-router";
import { ChevronLeft, ChevronRight, Map as MapIcon } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { IconButton } from "#/components/icon-button";
import { LoadMore } from "#/components/load-more";
import { EmptyState, NotRead, notRead, Page, Spinner } from "#/components/page";
import { Nothing } from "#/features/create/nothing";
import { useAccountTimeZone, useAccountToday } from "#/features/history/data";
import { DayMemo } from "#/features/history/memo";
import { OutingMap, OutingStory, useOuting } from "#/features/history/outing";
import { dayTitle } from "#/features/history/parts";
import { RecordingOff, useRecordingOff } from "#/features/history/recording-off";
import { useMomentCalendar } from "#/features/moments/data";
import { DayVlogs, OwnMoments } from "#/features/moments/day";
import { useMyVlogs } from "#/features/moments/vlog/data";
import { openHref } from "#/features/navigation/tabs-under";
import { activityClient } from "#/features/notes/activity/data";
import { OwnActivityRow } from "#/features/notes/activity/own-row";
import { useCalendar } from "#/features/plans/data";
import { ArchivedStory } from "#/features/stories/archived";
import { useArchivedStories } from "#/features/stories/data";
import { useTheme } from "#/lib/theme";
import { PlanRow } from "./plan-row";

/** `/lookback/<YYYY-MM-DD>`: one day of the caller's own past, with everything they did on it. */
export function LookbackDayScreen({ date }: { date: string }) {
  const { t } = useTranslation("history");
  return parseDay(date) ? (
    <Day date={date} />
  ) : (
    <Page testID="lookback-day">
      <Stack.Screen options={{ title: t("lookback:title") }} />
      <EmptyState emoji="🗓️" title={t("day.invalid")} />
    </Page>
  );
}

function Day({ date }: { date: string }) {
  const { t, i18n } = useTranslation("history");
  const { colors } = useTheme();
  const zone = useAccountTimeZone();
  const today = useAccountToday();
  const recordingOff = useRecordingOff();
  const month = monthOf(date);

  const outing = useOuting(date);
  const stories = useArchivedStories(date);
  const moments = useMomentCalendar(month);
  const vlogs = useMyVlogs(date);
  const calendar = useCalendar(month);
  const log = useInfiniteQuery(dayLogQuery(activityClient, date, zone));

  const kept = stories.data?.pages.flatMap((page) => page.stories) ?? [];
  const moment = moments.data?.days.find((day) => day.date === date);
  const plans = plansOfDay(calendar.data, date);
  const entries = log.data?.pages.flatMap((page) => page.activities) ?? [];

  // The day is told at once: each part has a length nobody knows before it is read.
  const reads: FirstRead[] = [outing.day, stories, moments, vlogs, calendar, log];
  const loading = outing.route.isPending || reads.some((read) => unreadBecause(read) === "loading");
  // The log is no story of its own: over it alone the day still says how it fills up.
  const nothing =
    outing.empty &&
    !reads.some((read) => notRead(read)) &&
    kept.length + (vlogs.data?.length ?? 0) + plans.length === 0 &&
    !moment;

  return (
    <Page
      testID="lookback-day"
      refresh={() => Promise.all([...reads, outing.route].map((read) => read.refetch()))}
    >
      <Stack.Screen
        options={{ title: dayTitle(date, i18n.language, date.slice(0, 4) !== today.slice(0, 4)) }}
      />
      <View className="flex-row items-center justify-between">
        <IconButton
          testID="lookback-day-previous"
          label={t("day.previous")}
          icon={<ChevronLeft size={20} color={colors.ink} />}
          onPress={() => router.replace(lookbackDay(shiftDay(date, -1)))}
        />
        {date <= today && (
          <Button
            testID="lookback-day-on-map"
            variant="ghost"
            size="sm"
            icon={<MapIcon size={18} color={colors.ink} />}
            onPress={() => openHref(replayPath(date))}
          >
            {t("day.onMap")}
          </Button>
        )}
        <IconButton
          testID="lookback-day-next"
          label={t("day.next")}
          disabled={date >= today}
          icon={<ChevronRight size={20} color={date >= today ? colors["ink-faint"] : colors.ink} />}
          onPress={() => router.replace(lookbackDay(shiftDay(date, 1)))}
        />
      </View>
      {loading ? (
        <Spinner />
      ) : (
        <>
          {date === today && <RecordingOff />}
          {!outing.empty && !notRead(outing.day) && <OutingMap outing={outing} />}
          {nothing &&
            (date === today && !recordingOff ? (
              <Nothing of="historyToday" />
            ) : (
              <EmptyState
                emoji="🛋️"
                title={t("day.emptyTitle")}
                body={date === today ? undefined : t("day.emptyBody")}
              />
            ))}
          <Part of="story" read={stories} show={kept.length > 0}>
            <View className="-m-1.5 flex-row flex-wrap">
              {kept.map((story) => (
                <View key={story.id} className="w-1/2 p-1.5">
                  <ArchivedStory
                    story={story}
                    onPress={() =>
                      router.push({
                        pathname: "/stories/archive/[storyId]",
                        params: { storyId: story.id, date },
                      })
                    }
                  />
                </View>
              ))}
            </View>
            <LoadMore button query={stories} />
          </Part>
          <Part of="moment" read={moments} show={Boolean(moment)}>
            {moment && <OwnMoments days={[moment]} />}
          </Part>
          <Part of="vlog" read={vlogs} show={Boolean(vlogs.data?.length)}>
            <DayVlogs date={date} vlogs={vlogs.data ?? []} />
          </Part>
          <Part of="route" read={outing.day} show={!outing.empty}>
            <View className="gap-4">
              <OutingStory outing={outing} />
              <Button
                testID="history-day-delete"
                variant="ghost"
                onPress={() => router.push(`/history/delete?date=${date}`)}
              >
                {t("lookback:day.deleteOuting")}
              </Button>
            </View>
          </Part>
          <Part of="plan" read={calendar} show={plans.length > 0}>
            <View className="gap-2">
              {plans.map((entry) => (
                <PlanRow key={entry.refId} entry={entry} />
              ))}
            </View>
          </Part>
          {!notRead(outing.day) && (
            <DayMemo
              key={`${date}:${outing.day.data.memo?.updatedAt?.seconds ?? 0}`}
              date={date}
              memo={outing.day.data.memo}
            />
          )}
          <Part of="log" read={log} show={entries.length > 0}>
            <View className="gap-1.5">
              {entries.map((activity) => (
                <OwnActivityRow key={activity.id} activity={activity} />
              ))}
            </View>
            <LoadMore button query={log} />
          </Part>
          <Pressable
            testID="day-recap"
            accessibilityRole="link"
            onPress={() => router.push(recapHref({ p: month }))}
            className="min-h-11 flex-row items-center gap-0.5 self-start px-1"
          >
            <Text className="font-bold text-brand-strong">{t("lookback:recapOfMonth")}</Text>
            <ChevronRight size={16} color={colors["brand-strong"]} />
          </Pressable>
        </>
      )}
    </Page>
  );
}

/** One kind of the day under its name; none when the day has nothing of it. */
function Part({
  of,
  read,
  show,
  children,
}: {
  of: "story" | "moment" | "vlog" | "route" | "plan" | "log";
  read: FirstRead;
  show: boolean;
  children: ReactNode;
}) {
  const { t } = useTranslation("lookback");
  const unread = notRead(read);
  if (!unread && !show) return null;
  return (
    <View testID={`day-${of}-part`} className="gap-2">
      <Text accessibilityRole="header" className="px-1 text-lg font-black text-ink">
        {t(`kind.${of}`)}
      </Text>
      {unread ? <NotRead query={read} compact /> : children}
    </View>
  );
}
