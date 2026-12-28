import { FlashList } from "@shopify/flash-list";
import { type notes, toMillis } from "@tokuly/api";
import { formatDay, monthOf, parseDay } from "@tokuly/core/format";
import { storyCover } from "@tokuly/core/stories";
import { formatterLocale } from "@tokuly/i18n/language";
import { router, Stack } from "expo-router";
import { Eye, Images, Sparkles, X } from "lucide-react-native";
import { type ReactNode, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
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
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { StoryCover } from "./cover";
import { useArchivedStories, useStoryCalendar } from "./data";

const COLUMNS = 2;

/** A date in the language shown (the phone's own zone: a story's day is the day it was left). */
function formatDate(date: Date, language: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(formatterLocale(language, Intl.DateTimeFormat), options).format(
    date,
  );
}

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

/** One kept story as a tile: its picture, whether it is still up or in a highlight, its day and its views. */
function ArchivedStory({ story, onPress }: { story: notes.Story; onPress(): void }) {
  const { t, i18n } = useTranslation("stories");
  const { colors } = useTheme();
  const day = formatDate(new Date(toMillis(story.createdAt)), i18n.language, {
    month: "short",
    day: "numeric",
  });
  return (
    <Pressable
      testID={`archived-story-${story.id}`}
      accessibilityRole="button"
      accessibilityLabel={story.title ? `${story.title} ${day}` : day}
      onPress={onPress}
      className="aspect-[3/4] flex-1 overflow-hidden rounded-card bg-surface-3 active:opacity-80"
      style={sticker(colors, "sm")}
    >
      <StoryCover image={storyCover(story)} width={240} />
      <View className="flex-row flex-wrap gap-1 p-2">
        {!story.expired && <Mark tone="bg-lime">{t("archive.live")}</Mark>}
        {story.highlighted && (
          <Mark tone="bg-sun" icon={<Sparkles size={12} color={INK_ON_BRIGHT} />}>
            {t("archive.highlighted")}
          </Mark>
        )}
      </View>
      <View className="absolute inset-x-0 bottom-0 bg-black/55 px-2.5 pt-2 pb-2">
        {story.title ? (
          <Text numberOfLines={2} className="text-sm font-black leading-5 text-white">
            {story.title}
          </Text>
        ) : null}
        <View className="mt-0.5 flex-row items-center gap-2">
          <Text className="text-xs font-bold text-white/85">{day}</Text>
          <View className="flex-row items-center gap-0.5">
            <Eye size={14} color="rgba(255,255,255,0.85)" />
            <Text className="text-xs font-bold text-white/85">{story.viewCount}</Text>
          </View>
          {story.items.length > 1 && (
            <View className="flex-row items-center gap-0.5">
              <Images size={14} color="rgba(255,255,255,0.85)" />
              <Text className="text-xs font-bold text-white/85">{story.items.length}</Text>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
}

/** A small label on a tile: 公開中, ハイライト. */
function Mark({ children, tone, icon }: { children: string; tone: string; icon?: ReactNode }) {
  return (
    <View
      className={`h-6 flex-row items-center gap-1 rounded-full border-2 px-2 ${tone}`}
      style={{ borderColor: INK_ON_BRIGHT }}
    >
      {icon}
      <Text className="text-[11px] font-black" style={{ color: INK_ON_BRIGHT }}>
        {children}
      </Text>
    </View>
  );
}
