import { FlashList } from "@shopify/flash-list";
import type { notes } from "@tokuly/api";
import { formatDay, monthOf, parseDay } from "@tokuly/core/format";
import { router, Stack } from "expo-router";
import { X } from "lucide-react-native";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { LoadMore, loadMore } from "#/components/load-more";
import { MonthGrid } from "#/components/month-grid";
import { NewButton } from "#/components/new-button";
import { NotRead, notRead, Spinner } from "#/components/page";
import { Nothing } from "#/features/create/nothing";
import { pictureUrl } from "#/lib/picture";
import { PullRefreshControl } from "#/lib/pull-refresh";
import { useTheme } from "#/lib/theme";
import { ArchivedStory, formatDate } from "./archived";
import { useArchivedStories, useStoryCalendar } from "./data";

const COLUMNS = 2;

/**
 * The viewer's own stories, kept after their day is over, as on the web (`/stories/archive`): a
 * calendar with the picture of each day that has stories, and the stories of the day picked (or
 * all of them, newest first). A story opens in the viewer, where it can go into a highlight.
 */
export function StoryArchiveScreen() {
  const { t, i18n } = useTranslation("stories");
  const { colors } = useTheme();
  const today = formatDay(new Date());
  const [month, setMonth] = useState(() => monthOf(today));
  const [date, setDate] = useState("");
  const calendar = useStoryCalendar(month);
  const archive = useArchivedStories(date);
  const pages = archive.data?.pages;
  const rows = useMemo(() => {
    const stories = pages?.flatMap((page) => page.stories) ?? [];
    return Array.from({ length: Math.ceil(stories.length / COLUMNS) }, (_, row) =>
      stories.slice(row * COLUMNS, (row + 1) * COLUMNS),
    );
  }, [pages]);

  const days = new Map(calendar.data?.map((day) => [day.date, day]));
  const create = () => router.push("/stories/new");
  const play = (story: notes.Story) =>
    router.push({ pathname: "/stories/archive/[storyId]", params: { storyId: story.id, date } });

  const header = (
    <View className="gap-4 pb-3">
      <Card className="gap-2 p-3">
        <MonthGrid
          testID="story-calendar"
          month={month}
          onMonthChange={(next) => {
            setMonth(next);
            setDate("");
          }}
          today={today}
          lastMonth={monthOf(today)}
          day={(day) => {
            const entry = days.get(day);
            if (!entry) return undefined;
            return {
              label: t("archive.day", {
                date: formatDate(parseDay(day)!, i18n.language, { month: "long", day: "numeric" }),
                count: entry.storyCount,
              }),
              onPress: () => setDate(date === day ? "" : day),
              chosen: date === day,
              active: true,
              picture: pictureUrl(entry.cover, 56),
              paper: colors["surface-3"],
              corner: entry.storyCount > 1 && (
                <View className="rounded-full bg-pink px-1">
                  <Text className="text-[10px] font-black leading-4 text-white">
                    {entry.storyCount}
                  </Text>
                </View>
              ),
            };
          }}
        />
        {notRead(calendar) && <NotRead query={calendar} compact namespace="stories" />}
      </Card>
      <View className="min-h-11 flex-row items-center gap-2">
        <Text accessibilityRole="header" className="flex-1 text-lg font-black text-ink">
          {date
            ? formatDate(new Date(`${date}T00:00:00`), i18n.language, {
                month: "long",
                day: "numeric",
                weekday: "short",
              })
            : t("archive.all")}
        </Text>
        {date ? (
          <Button
            testID="story-archive-all"
            size="sm"
            variant="ghost"
            icon={<X size={16} color={colors.ink} />}
            onPress={() => setDate("")}
          >
            {t("archive.showAll")}
          </Button>
        ) : null}
      </View>
    </View>
  );

  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      <Stack.Screen options={{ title: t("archive.title") }} />
      <NewButton testID="story-archive-add" onPress={create}>
        {t("archive.add")}
      </NewButton>
      <FlashList
        testID="story-archive"
        data={rows}
        keyExtractor={(row) => row[0]?.id ?? ""}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 48 }}
        ListHeaderComponent={header}
        onEndReached={() => loadMore(archive)}
        refreshControl={
          <PullRefreshControl
            refresh={() => Promise.all([archive.refetch(), calendar.refetch()])}
          />
        }
        renderItem={({ item: row }) => (
          <View className="flex-row gap-3 pb-3">
            {row.map((story) => (
              <ArchivedStory key={story.id} story={story} onPress={() => play(story)} />
            ))}
            {row.length < COLUMNS ? <View className="flex-1" /> : null}
          </View>
        )}
        ListEmptyComponent={
          notRead(archive) ? (
            <NotRead query={archive} loading={<Spinner />} namespace="stories" />
          ) : (
            <Nothing of="stories" />
          )
        }
        ListFooterComponent={<LoadMore query={archive} />}
      />
    </SafeAreaView>
  );
}
