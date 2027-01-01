import { useQueries } from "@tanstack/react-query";
import { monthOf } from "@tokuly/core/format";
import {
  LOOKBACK_COLOR,
  LOOKBACK_KINDS,
  type LookbackKind,
  type LookbackSearch,
  lookbackDay,
  type PastDay,
  pastCorner,
  pastDays,
  pastLabel,
  pastMonth,
  pastPicture,
  pastQueries,
} from "@tokuly/core/lookback";
import { router } from "expo-router";
import { EyeOff, ListX, MoreHorizontal, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { Card } from "#/components/card";
import { ChoiceChips } from "#/components/choice-chips";
import { IconButton } from "#/components/icon-button";
import { FlashList } from "#/components/list";
import { loadMore } from "#/components/load-more";
import { MonthGrid } from "#/components/month-grid";
import { NewButton } from "#/components/new-button";
import { SafeAreaView } from "#/components/safe-area";
import { Tabs } from "#/components/tabs";
import { historyClient, useAccountTimeZone, useAccountToday } from "#/features/history/data";
import { NightsList, VisitsList } from "#/features/history/lists";
import { RecordingOff } from "#/features/history/recording-off";
import { momentClient } from "#/features/moments/data";
import { vlogClient } from "#/features/moments/vlog/data";
import { ClearLogDialog, LogVisibilitySheet } from "#/features/notes/activity/my-log";
import { recapClient } from "#/features/notes/recap/data";
import { calendarClient } from "#/features/plans/data";
import { storyClient } from "#/features/stories/data";
import { pictureUrl } from "#/lib/picture";
import { PullRefreshControl } from "#/lib/pull-refresh";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { type PastRow, usePastRows } from "./month-lists";

const CLIENTS = {
  stories: storyClient,
  moments: momentClient,
  vlogs: vlogClient,
  history: historyClient,
  plans: calendarClient,
  recaps: recapClient,
};

/**
 * `/lookback`: the caller's own past, a month at a time, as on the web. The grid marks what each
 * day holds and a day opens to all of it; the chips leave one kind, with the list and the actions
 * it has.
 */
export function LookbackScreen(asked: LookbackSearch) {
  const { t } = useTranslation("lookback");
  const { colors } = useTheme();
  const today = useAccountToday();
  const zone = useAccountTimeZone();
  const [kind, setKind] = useState(asked.kind);
  const [chosen, setChosen] = useState(asked.month);
  const [nights, setNights] = useState(Boolean(asked.nights));
  // Never a month to come, whatever the address says.
  const month = chosen && chosen < monthOf(today) ? chosen : monthOf(today);

  const queries = pastQueries(CLIENTS, month, zone, kind);
  const answers = useQueries({ queries });
  const reads = answers.filter((_, index) => queries[index]!.enabled);
  const read = pastMonth(answers);
  const days = pastDays(month, today, read, kind);
  const list = usePastRows({ month, kind, days, read, reads });
  const [menu, setMenu] = useState(false);
  const [sheet, setSheet] = useState<"visibility" | "log">();

  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      <NewButton
        testID={kind === "vlog" ? "lookback-new-vlog" : "lookback-new-story"}
        shown={kind === "story" || kind === "vlog"}
        onPress={() => router.push(kind === "vlog" ? "/vlog/new" : "/stories/new")}
        beside={
          <IconButton
            testID="lookback-menu"
            label={t("menu")}
            icon={<MoreHorizontal size={22} color={colors.ink} />}
            onPress={() => setMenu(true)}
          />
        }
      >
        {t(kind === "vlog" ? "film" : "stories:archive.add")}
      </NewButton>
      <FlashList<PastRow>
        testID="lookback"
        data={kind === "visit" ? [] : list.rows}
        keyExtractor={(row) => row.key}
        getItemType={(row) => row.type}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 48 }}
        renderItem={({ item }) => <>{item.draw()}</>}
        onEndReached={() => list.query && loadMore(list.query)}
        refreshControl={
          <PullRefreshControl
            refresh={() => Promise.all([...reads, ...list.reads].map((one) => one.refetch()))}
          />
        }
        ListHeaderComponent={
          <View className="gap-4 pb-3">
            <ChoiceChips<LookbackKind | "">
              testID="lookback-kind"
              label={t("filter")}
              value={kind ?? ""}
              onChange={(next) => setKind(next || undefined)}
              options={[
                { value: "", label: t("all") },
                ...LOOKBACK_KINDS.map((one) => ({
                  value: one,
                  label: t(`kind.${one}`),
                  leading: <Dot kind={one} size={10} />,
                })),
              ]}
            />
            <Card className="p-3">
              <Month
                month={month}
                today={today}
                days={days}
                kind={kind}
                onMonthChange={setChosen}
              />
            </Card>
            {(!kind || kind === "route" || kind === "visit") && <RecordingOff />}
            {kind === "visit" ? (
              <>
                <Tabs<"all" | "nights">
                  testID="lookback-visits"
                  items={[
                    { value: "all", label: t("visits.all") },
                    { value: "nights", label: t("visits.nights") },
                  ]}
                  value={nights ? "nights" : "all"}
                  onChange={(next) => setNights(next === "nights")}
                />
                {nights ? <NightsList /> : <VisitsList />}
              </>
            ) : (
              list.head
            )}
          </View>
        }
        ListEmptyComponent={kind === "visit" ? null : list.nothing}
        ListFooterComponent={list.foot}
      />
      <ActionSheet
        visible={menu}
        onClose={() => setMenu(false)}
        actions={[
          {
            key: "visibility",
            label: t("notes:activity.preferences.open"),
            icon: <EyeOff size={20} color={colors.ink} />,
            onPress: () => setSheet("visibility"),
          },
          {
            key: "clear-log",
            label: t("notes:activity.clear.open"),
            icon: <ListX size={20} color={colors["word-danger"]} />,
            destructive: true,
            onPress: () => setSheet("log"),
          },
          {
            key: "delete-history",
            label: t("history:delete.action"),
            icon: <Trash2 size={20} color={colors["word-danger"]} />,
            destructive: true,
            onPress: () => router.push("/history/delete"),
          },
        ]}
      />
      {sheet === "log" && <ClearLogDialog onClose={() => setSheet(undefined)} />}
      <LogVisibilitySheet visible={sheet === "visibility"} onClose={() => setSheet(undefined)} />
    </SafeAreaView>
  );
}

function Month({
  month,
  today,
  days,
  kind,
  onMonthChange,
}: {
  month: string;
  today: string;
  days: PastDay[];
  kind: LookbackKind | undefined;
  onMonthChange(month: string): void;
}) {
  const { i18n } = useTranslation("lookback");
  const { colors } = useTheme();
  const byDate = new Map(days.map((day) => [day.date, day]));
  return (
    <MonthGrid
      testID="lookback-month"
      month={month}
      onMonthChange={onMonthChange}
      today={today}
      lastMonth={monthOf(today)}
      day={(date, inMonth) => {
        // The neighbouring months are not read here: their days say nothing.
        if (!inMonth || date > today) return undefined;
        const day = byDate.get(date);
        const picture = day && pastPicture(day, kind);
        // Of one kind how many or that it was on time, of all of them the memo.
        const said = day && pastCorner(day, kind);
        const fresh = kind === "route" && Boolean(day?.outing?.newCellCount);
        return {
          label: pastLabel(i18n, date, day),
          onPress: () => router.push(lookbackDay(date)),
          active: Boolean(day),
          picture: pictureUrl(picture, 64),
          placeholder: picture?.thumbhash ? { thumbhash: picture.thumbhash } : undefined,
          color: picture?.dominantColor,
          paper: day && (fresh ? colors.lime : colors["brand-soft"]),
          ink: day && (fresh ? INK_ON_BRIGHT : colors["brand-strong"]),
          corner: typeof said === "string" && <Text className="text-[9px]">{said}</Text>,
          // At the foot, where the day's own number is not covered.
          mark:
            typeof said === "number" ? (
              <View className="min-w-4 rounded-full bg-pink px-1">
                <Text
                  maxFontSizeMultiplier={1.2}
                  className="text-center text-[9px] leading-[11px] font-black text-[#17122b]"
                >
                  {said}
                </Text>
              </View>
            ) : (
              !kind && day && day.kinds.map((one) => <Dot key={one} kind={one} size={5} />)
            ),
        };
      }}
    />
  );
}

function Dot({ kind, size }: { kind: LookbackKind; size: number }) {
  const { colors } = useTheme();
  return (
    <View
      className="rounded-full border border-ink/30"
      style={{ width: size, height: size, backgroundColor: colors[LOOKBACK_COLOR[kind]] }}
    />
  );
}
