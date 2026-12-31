import { type quest, toMillis } from "@tokuly/api";
import { formatNumber } from "@tokuly/core/format";
import { fraction, levelFraction, rerollLine, xpToNextLevel } from "@tokuly/core/quest";
import { router } from "expo-router";
import { Award, Flame, Gift, Settings2, Shuffle, Sparkles, Trophy } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Card } from "#/components/card";
import { StatTile, StatTiles } from "#/components/facts";
import { useHeld } from "#/components/held";
import { EmptyState, NotRead, notRead, Page, Row, Section } from "#/components/page";
import { ProgressBar } from "#/components/progress-bar";
import { SeeAll } from "#/components/see-all";
import { useNow } from "#/lib/clock";
import { useRemainingText } from "#/lib/remaining";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { useClaim, useReroll } from "./actions";
import { useCoins, useLocalized, useMissions, useProgress } from "./data";
import { MissionCard } from "./mission-card";
import { RewardLine, TitlePill } from "./parts";

/**
 * `/quest`: where the player stands (level, XP, title, coins), today's and
 * this week's missions with their rewards, the bonus for finishing the day,
 * the day's reroll, rewards of earlier days still waiting, and the badges.
 */
export function QuestScreen() {
  const { t } = useTranslation(["quest", "mobile"]);
  const { colors } = useTheme();
  const progress = useProgress();
  return (
    <Page testID="quest-screen">
      <LevelCard />
      <Missions />
      <TodaySources />
      <Section>
        <Row
          testID="quest-badges"
          leading={<Award size={20} color={colors.ink} />}
          title={t("quest:nav.badges")}
          note={
            progress.data
              ? t("mobile:quest.badgesHint", { count: progress.data.badgeCount })
              : undefined
          }
          onPress={() => router.push("/quest/badges")}
        />
        <Row
          testID="quest-showcase"
          leading={<Sparkles size={20} color={colors.ink} />}
          title={t("quest:showcase.title")}
          onPress={() => router.push("/quest/showcase")}
        />
        <Row
          testID="quest-streaks"
          leading={<Flame size={20} color={colors.ink} />}
          title={t("quest:nav.streaks")}
          onPress={() => router.push("/quest/streaks")}
        />
        <Row
          testID="quest-ranking"
          leading={<Trophy size={20} color={colors.ink} />}
          title={t("quest:nav.ranking")}
          onPress={() => router.push("/quest/ranking")}
        />
        <Row
          testID="quest-settings"
          leading={<Settings2 size={20} color={colors.ink} />}
          title={t("quest:settings.title")}
          onPress={() => router.push("/quest/settings")}
        />
      </Section>
    </Page>
  );
}

/** The level with the bar to the next one, the title worn, and the coins (the wallet's number). */
function LevelCard() {
  const { t, i18n } = useTranslation(["quest", "mobile", "common"]);
  const { colors } = useTheme();
  const text = useLocalized();
  const query = useProgress();
  useHeld(query);
  const progress = query.data;
  const coins = useCoins();

  if (notRead(query) || !progress?.level) return <NotRead query={query} namespace="quest" />;

  const level = progress.level;
  const title = text(progress.title?.text);
  return (
    <Card className="overflow-hidden">
      <View className="gap-3 bg-sun p-4">
        <View className="flex-row items-center gap-4">
          <View
            className="h-20 w-20 items-center justify-center rounded-full bg-surface"
            style={sticker(colors, "sm")}
            accessibilityLabel={t("level.label", { level: level.level })}
          >
            <Text className="text-[11px] font-black text-ink">Lv.</Text>
            <Text testID="quest-level" className="text-4xl font-black text-ink">
              {level.level}
            </Text>
          </View>
          <View className="flex-1 gap-1">
            {title ? <TitlePill title={title} /> : null}
            <Text className="text-2xl font-black" style={{ color: INK_ON_BRIGHT }}>
              {t("home.totalXp", { xp: formatNumber(i18n.language, Number(level.totalXp)) })}
            </Text>
            <Text className="text-sm font-bold" style={{ color: INK_ON_BRIGHT }}>
              {t("home.toNext", {
                xp: formatNumber(i18n.language, xpToNextLevel(level)),
                level: level.level + 1,
              })}
            </Text>
          </View>
        </View>
        <View className="flex-row">
          <ProgressBar value={levelFraction(level)} label={t("home.levelBar")} />
        </View>
        <Text className="text-right text-xs font-black" style={{ color: INK_ON_BRIGHT }}>
          {t("home.levelBarValue", {
            into: formatNumber(i18n.language, Number(level.xpIntoLevel)),
            needed: formatNumber(i18n.language, Number(level.xpForNextLevel)),
          })}
        </Text>
      </View>
      <View className="border-t-2 border-ink p-4">
        <StatTiles>
          <StatTile label={t("home.today")} value={t("xp.amount", { xp: progress.xpToday })} />
          <StatTile label={t("home.badges")} value={progress.badgeCount} />
          <StatTile
            label={t("home.activeDays")}
            value={t("home.days", { count: progress.activeDays })}
          />
          <StatTile
            testID="quest-coins"
            label={t("mobile:quest.coins")}
            before={coins.data === undefined ? "" : "🪙 "}
            value={coins.data ?? "…"}
          />
        </StatTiles>
      </View>
    </Card>
  );
}

/** What gave XP today, source by source, with how much each may still give. */
function TodaySources() {
  // Unread is quiet: the level over it is the same read, and says it.
  const { data: progress } = useProgress();
  return progress && progress.sources.length > 0 ? <Sources of={progress.sources} /> : null;
}

function Sources({ of }: { of: quest.SourceProgress[] }) {
  const { t } = useTranslation("quest");
  const text = useLocalized();
  // What had earned something when the page was opened is first, and stays there while it is read.
  const [first] = useState(
    () => new Set(of.filter((item) => item.xpToday > 0).map((item) => item.source?.key)),
  );
  const sources = [...of].sort(
    (a, b) => Number(first.has(b.source?.key)) - Number(first.has(a.source?.key)),
  );
  return (
    <View testID="quest-sources" className="gap-3">
      <Heading
        action={
          <SeeAll testID="quest-xp" href="/quest/xp">
            {t("sources.howTo")}
          </SeeAll>
        }
      >
        {t("sources.title")}
      </Heading>
      <Card className="gap-3 p-4">
        {sources.map(({ source, xpToday, capped }) => {
          if (!source) return null;
          const name = text(source.name);
          const cap = source.dailyCap;
          return (
            <View key={source.key} className="gap-1">
              <View className="flex-row items-center gap-2">
                <Text className="text-sm">{source.emoji}</Text>
                <Text numberOfLines={1} className="min-w-0 flex-1 text-sm font-bold text-ink">
                  {name}
                </Text>
                {capped && (
                  <View className="rounded-full bg-lime px-1.5 py-0.5">
                    <Text className="text-[10px] font-black" style={{ color: INK_ON_BRIGHT }}>
                      {t("sources.capped")}
                    </Text>
                  </View>
                )}
                <Text
                  className={`text-sm font-bold ${xpToday > 0 ? "text-ink" : "text-ink-faint"}`}
                >
                  {cap > 0
                    ? t("sources.ofCap", { xp: xpToday, cap })
                    : t("xp.amount", { xp: xpToday })}
                </Text>
              </View>
              {cap > 0 && (
                <View className="flex-row">
                  <ProgressBar
                    thin
                    value={fraction(xpToday, cap)}
                    label={t("sources.bar", { name })}
                    tone={capped ? "lime" : "brand"}
                  />
                </View>
              )}
            </View>
          );
        })}
      </Card>
    </View>
  );
}

/** Today's and this week's missions, and what earlier days left to collect. */
function Missions() {
  const { t } = useTranslation(["quest", "common"]);
  const { colors } = useTheme();
  const query = useMissions();
  useHeld(query);
  const data = query.data;
  const now = useNow(30_000);
  const left = useRemainingText();
  const { claim, claiming } = useClaim();
  const reroll = useReroll();

  if (notRead(query) || !data) return <NotRead query={query} namespace="quest" />;

  const card = (mission: quest.Mission) => (
    <MissionCard
      key={mission.id}
      mission={mission}
      now={now}
      claiming={claiming === mission.id}
      rerolling={reroll.rerolling === mission.id}
      onClaim={() => claim(mission)}
      onReroll={mission.rerollable ? () => reroll.ask(mission) : undefined}
    />
  );
  const bonus = data.dailyBonus;
  const resets = (at: typeof data.dailyResetsAt) =>
    at ? t("missions.resetsIn", { left: left(toMillis(at), now) }) : undefined;

  return (
    <>
      {data.unclaimed.length > 0 && (
        <View className="gap-3">
          <Heading action={t("missions.unclaimedHint")}>{t("missions.unclaimed")}</Heading>
          {data.unclaimed.map(card)}
        </View>
      )}

      <View className="gap-3">
        <Heading action={resets(data.dailyResetsAt)}>{t("missions.daily")}</Heading>
        {data.daily.length === 0 ? (
          <EmptyState emoji="🌙" title={t("missions.none")} body={t("missions.noneBody")} />
        ) : (
          data.daily.map(card)
        )}
        {bonus && bonus.required > 0 && (
          // Drawn by hand: what completing the day gives, a card with a dashed edge until it is earned.
          <View
            testID="quest-bonus"
            className={`flex-row items-center gap-3 rounded-card border-2 border-dashed border-ink px-4 py-3 ${bonus.granted ? "bg-lime" : "bg-surface"}`}
          >
            <Gift size={24} color={bonus.granted ? INK_ON_BRIGHT : colors.ink} />
            <View className="flex-1">
              <Text
                className="font-black"
                style={{ color: bonus.granted ? INK_ON_BRIGHT : colors.ink }}
              >
                {bonus.granted ? t("missions.bonusGranted") : t("missions.bonus")}
              </Text>
              <Text
                className="text-sm font-bold"
                style={{ color: bonus.granted ? INK_ON_BRIGHT : colors["ink-soft"] }}
              >
                {t("missions.bonusProgress", { claimed: bonus.claimed, required: bonus.required })}
              </Text>
            </View>
            <RewardLine reward={bonus.reward} />
          </View>
        )}
        <View className="flex-row items-center gap-1.5 px-1">
          <Shuffle size={16} color={colors["ink-soft"]} />
          <Text className="flex-1 text-sm font-bold text-ink-soft">
            {t(`missions.${rerollLine(data)}`)}
          </Text>
        </View>
      </View>

      {data.weekly && (
        <View className="gap-3">
          <Heading action={resets(data.weeklyResetsAt)}>{t("missions.weekly")}</Heading>
          {card(data.weekly)}
        </View>
      )}
    </>
  );
}
