import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import type { quest } from "@tokuly/api";
import { shiftDate } from "@tokuly/core/format";
import { formatDay, questQueries } from "@tokuly/core/quest";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Card } from "#/components/card";
import { LoadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Page, Skeleton } from "#/components/page";
import { Tabs } from "#/components/tabs";
import { useAccountToday } from "#/features/history/data";
import { questClient, useLocalized, useProgress } from "./data";
import { SectionTitle } from "./parts";

export type XpTab = "rules" | "history";

/**
 * `/quest/xp`: how XP is earned (every rule under the daily cap it counts against, the level
 * curve and what a level-up pays) and what was earned day by day. `?tab=history` opens the days.
 */
export function XpScreen({ tab: first }: { tab: XpTab }) {
  const { t } = useTranslation("quest");
  const [tab, setTab] = useState(first);
  return (
    <Page testID="quest-xp-screen">
      <Tabs
        testID="quest-xp-tabs"
        items={[
          { value: "rules", label: t("xpGuide.tabs.rules") },
          { value: "history", label: t("xpGuide.tabs.history") },
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === "rules" ? <Rules /> : <History />}
    </Page>
  );
}

function Rules() {
  const { t } = useTranslation("quest");
  const text = useLocalized();
  const { data: progress } = useProgress();
  const rules = useQuery(questQueries.rules(questClient));
  if (rules.isLoadingError)
    return (
      <LoadFailed
        compact
        testID="quest-xp-rules-failed"
        namespace="quest"
        error={rules.error}
        retry={() => void rules.refetch()}
      />
    );
  if (!rules.data)
    return (
      <>
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </>
    );
  const { sources, curve } = rules.data;
  const today = new Map(progress?.sources.map((item) => [item.source?.key ?? "", item.xpToday]));
  const level = progress?.level?.level ?? 1;
  return (
    <>
      <Text className="px-1 text-sm leading-5 text-ink-soft">{t("xpGuide.intro")}</Text>
      {sources.map((source) => {
        const own = rules.data.rules.filter((rule) => rule.source === source.key);
        if (own.length === 0) return null;
        return (
          <View key={source.key} className="gap-2 pt-2">
            <SectionTitle
              title={`${source.emoji} ${text(source.name)}`}
              aside={
                source.dailyCap > 0
                  ? t("xpGuide.cap", { xp: today.get(source.key) ?? 0, cap: source.dailyCap })
                  : t("xpGuide.noCap")
              }
            />
            <Card className="px-4">
              {own.map((rule, index) => (
                <RuleRow key={rule.key} rule={rule} divided={index > 0} />
              ))}
            </Card>
          </View>
        );
      })}
      {curve && (
        <View testID="quest-xp-levels" className="gap-2 pt-2">
          <SectionTitle title={t("xpGuide.levels")} />
          <Text className="px-1 text-sm leading-5 text-ink-soft">
            {t("xpGuide.curve", { first: curve.firstLevelXp, step: curve.stepXp })}
          </Text>
          <View className="flex-row flex-wrap gap-x-4 gap-y-1 px-1">
            <Text className="text-sm font-bold text-ink">
              {`${t("xpGuide.levelUpCoins")} 🪙+${curve.levelUpCoins}`}
            </Text>
            <Text className="text-sm font-bold text-ink">
              {`${t("xpGuide.milestoneCoins")} 🪙+${curve.milestoneLevelCoins}`}
            </Text>
          </View>
          <Card className="flex-row flex-wrap p-4">
            {curve.thresholds.slice(0, 30).map((xp, index) => {
              const reached = index + 2;
              const ink =
                reached <= level
                  ? "text-ink-faint"
                  : reached === level + 1
                    ? "text-brand"
                    : "text-ink";
              return (
                <View key={reached} className="w-1/2 flex-row justify-between px-2 py-1">
                  <Text className={`text-sm font-bold ${ink}`}>
                    {t("level.short", { level: reached })}
                  </Text>
                  <Text className={`text-sm font-bold ${ink}`}>
                    {t("xp.amount", { xp: Number(xp).toLocaleString() })}
                  </Text>
                </View>
              );
            })}
          </Card>
        </View>
      )}
    </>
  );
}

function RuleRow({ rule, divided }: { rule: quest.EarningRule; divided: boolean }) {
  const { t } = useTranslation("quest");
  const text = useLocalized();
  const unit = text(rule.perUnit);
  const notes = [
    rule.countsForStreak && `🔥 ${t("xpGuide.countsForStreak")}`,
    !rule.live && t("xpGuide.notLive"),
  ].filter(Boolean);
  const ink = rule.live ? "text-ink" : "text-ink-faint";
  return (
    <View
      className={`flex-row items-center gap-3 py-2.5 ${divided ? "border-t-2 border-line" : ""}`}
    >
      <View className="min-w-0 flex-1">
        <Text className={`font-bold ${ink}`}>{text(rule.text)}</Text>
        {notes.length > 0 && (
          <Text className="text-xs font-bold text-ink-faint">{notes.join("  ")}</Text>
        )}
      </View>
      <Text className={`font-black ${ink}`}>
        {unit
          ? t("xpGuide.perUnit", { xp: rule.xp, unit })
          : rule.xp > 0
            ? t("xp.plus", { xp: rule.xp })
            : "—"}
      </Text>
    </View>
  );
}

function History() {
  const { t, i18n } = useTranslation("quest");
  const text = useLocalized();
  const today = useAccountToday();
  const { data: progress } = useProgress();
  const query = useInfiniteQuery(questQueries.history(questClient));
  if (query.isLoadingError)
    return (
      <LoadFailed
        compact
        testID="quest-xp-history-failed"
        namespace="quest"
        error={query.error}
        retry={() => void query.refetch()}
      />
    );
  if (!query.data)
    return (
      <>
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </>
    );
  const days = query.data.pages.flatMap((page) => page.days);
  if (days.length === 0)
    return <EmptyState emoji="🌱" title={t("history.empty")} body={t("history.emptyBody")} />;
  const sources = new Map(progress?.sources.map((item) => [item.source?.key ?? "", item.source]));
  const most = Math.max(1, ...days.map((day) => day.xp));
  const label = (date: string) =>
    date === today
      ? t("history.today")
      : date === shiftDate(today, -1)
        ? t("history.yesterday")
        : formatDay(date, i18n.language, date.slice(0, 4) !== today.slice(0, 4));
  return (
    <>
      <Card testID="quest-xp-days" className="px-4">
        {days.map((day, index) => (
          <View
            key={day.date}
            className={`gap-1.5 py-3 ${index > 0 ? "border-t-2 border-line" : ""}`}
          >
            <View className="flex-row items-baseline justify-between gap-3">
              <Text className="font-black text-ink">{label(day.date)}</Text>
              <Text className="font-black text-brand">{t("xp.plus", { xp: day.xp })}</Text>
            </View>
            {/* How the day compares with the best one listed; the number beside it says the same. */}
            <View
              importantForAccessibility="no-hide-descendants"
              accessibilityElementsHidden
              className="h-2 overflow-hidden rounded-full bg-surface-3"
            >
              <View
                className="h-full rounded-full bg-brand"
                style={{ width: `${(day.xp / most) * 100}%` }}
              />
            </View>
            <View className="flex-row flex-wrap gap-x-3">
              {day.sources.map((item) => {
                const source = sources.get(item.source);
                return (
                  <Text key={item.source} className="text-xs font-bold text-ink-soft">
                    {`${source?.emoji ?? ""} ${text(source?.name) || item.source} ${item.xp}`.trim()}
                  </Text>
                );
              })}
            </View>
          </View>
        ))}
      </Card>
      <LoadMore button query={query} testID="quest-xp-more" />
    </>
  );
}
