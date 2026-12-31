import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { type quest, toMillis } from "@tokuly/api";
import { formatNumber } from "@tokuly/core/format";
import {
  chosenBoard,
  formatDay,
  PERIOD_KEY,
  type PeriodKey,
  questKeys,
  rankingQueries,
  seasonStanding,
} from "@tokuly/core/quest";
import { rankingDates } from "@tokuly/core/ranking";
import { router, Stack } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, RefreshControl, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Card, Chip } from "#/components/card";
import { StatTile, StatTiles } from "#/components/facts";
import { FillsDown, Held, useHeld } from "#/components/held";
import { useNameOf } from "#/components/identity";
import { LoadMore } from "#/components/load-more";
import { EmptyState, NotRead, notRead, Row, Section, Spinner } from "#/components/page";
import { type RankedPerson, RankingList, RankingPicker } from "#/components/ranking";
import { SafeAreaView } from "#/components/safe-area";
import { ScrollView } from "#/components/scroll-view";
import { Tabs } from "#/components/tabs";
import { Nothing } from "#/features/create/nothing";
import { coinsInHeader } from "#/features/wallet/balance-pill";
import { useNow } from "#/lib/clock";
import { useRemainingText } from "#/lib/remaining";
import { leaderboardClient, useLocalized } from "./data";
import { BadgeMedal, LevelPill, TitlePill, useBadgeName } from "./parts";

/**
 * `/quest/ranking`: the running season (a calendar month of XP among
 * friends, with its badge and countdown), the boards — XP by week, season or
 * all time, and the longest streak — and how earlier seasons ended. Only the
 * player and their friends are ever listed. The rules are
 * `@tokuly/core/quest`'s, as on the web.
 */
export function RankingScreen() {
  const { t } = useTranslation("quest");
  const text = useLocalized();
  const queryClient = useQueryClient();
  const boards = useQuery(rankingQueries.boards(leaderboardClient));
  const [boardKey, setBoardKey] = useState<string | undefined>(undefined);
  const [periodKey, setPeriodKey] = useState<PeriodKey | undefined>(undefined);
  const chosen = chosenBoard(boards.data, boardKey, periodKey);
  const [refreshing, setRefreshing] = useState(false);
  const refresh = async () => {
    setRefreshing(true);
    await Promise.all(
      [questKeys.boards, questKeys.leaderboards, questKeys.season].map((queryKey) =>
        queryClient.invalidateQueries({ queryKey }),
      ),
    );
    setRefreshing(false);
  };
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      <Stack.Screen options={coinsInHeader} />
      <ScrollView
        testID="quest-ranking"
        contentContainerClassName="gap-5 px-4 pt-4 pb-12"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void refresh()} />}
      >
        <FillsDown>
          <SeasonCard />
          <View className="gap-3">
            <Heading>{t("ranking.boards")}</Heading>
            {notRead(boards) ? (
              <NotRead
                query={boards}
                namespace="quest"
                loading={
                  <Held>
                    <Spinner />
                  </Held>
                }
              />
            ) : !chosen ? (
              <EmptyState emoji="🏝️" title={t("ranking.noBoards")} />
            ) : (
              <>
                <Tabs
                  testID="ranking-board"
                  items={(boards.data ?? []).map((item) => ({
                    value: item.key,
                    label: `${item.emoji} ${text(item.name)}`,
                  }))}
                  value={chosen.board.key}
                  onChange={(key) => {
                    setBoardKey(key);
                    setPeriodKey(undefined);
                  }}
                />
                <RankingPicker
                  periods={{
                    of: chosen.board.periods.map((item) => PERIOD_KEY[item]),
                    value: PERIOD_KEY[chosen.period],
                    onChange: setPeriodKey,
                  }}
                />
                <Board board={chosen.board} period={chosen.period} />
              </>
            )}
          </View>
          <SeasonResults />
        </FillsDown>
      </ScrollView>
    </SafeAreaView>
  );
}

/** One board for one period: the player and their friends, and the player below the top when they are not in it. */
function Board({ board, period }: { board: quest.Leaderboard; period: quest.LeaderboardPeriod }) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("quest");
  const text = useLocalized();
  const read = useQuery({
    ...rankingQueries.board(leaderboardClient, board.key, period),
    placeholderData: keepPreviousData,
  });
  const { data } = read;
  const person = (entry: quest.LeaderboardEntry): RankedPerson => {
    const { user, rank, me } = entry;
    const title = text(entry.title?.text);
    return {
      user,
      rank,
      me,
      value: rank > 0 ? formatNumber(i18n.language, Number(entry.value)) : t("ranking.unranked"),
      unit: rank > 0 ? text(board.unit) : undefined,
      note: (
        <View className="flex-row flex-wrap items-center gap-1 pt-0.5">
          <LevelPill level={entry.level} />
          {title ? <TitlePill title={title} /> : null}
        </View>
      ),
      ...(user && !user.deleted
        ? {
            onOpen: () => router.push(`/quest/u/${user.handle}`),
            opens: t("profile.open", { name: nameOf({ user }) }),
          }
        : {}),
    };
  };
  return (
    <RankingList
      label={text(board.name)}
      read={read}
      namespace="quest"
      entries={data?.entries.map(person)}
      mine={data?.me && person(data.me)}
      waiting={read.isPlaceholderData}
      dates={{
        text:
          data?.periodStart && data.periodEnd
            ? t(
                "common:ranking.dates",
                rankingDates(data.periodStart, data.periodEnd, i18n.language),
              )
            : t("common:ranking.periods.allTime"),
      }}
      empty={<Nothing of="questRanking" />}
      invite={t("ranking.lonely")}
    />
  );
}

/** The season that is running: the badge to win, where the player stands, and how long is left. */
function SeasonCard() {
  const { t, i18n } = useTranslation("quest");
  const text = useLocalized();
  const badgeName = useBadgeName();
  const left = useRemainingText();
  const now = useNow(60_000);
  const query = useQuery(rankingQueries.season(leaderboardClient));
  const season = query.data;
  if (query.isPending || query.isLoadingError)
    return (
      <NotRead
        query={query}
        namespace="quest"
        compact
        loading={
          <Held>
            <Spinner />
          </Held>
        }
      />
    );
  if (!season) return null;
  const standing = seasonStanding(season);
  const stats: [string, string][] = [
    [t("season.xp"), formatNumber(i18n.language, Number(season.xp))],
    [
      t("season.rank"),
      season.rank > 0 ? t("season.rankOf", { rank: season.rank, size: season.groupSize }) : "–",
    ],
    [
      t("season.badgeLine"),
      standing === "noContest" ? "–" : t("season.topN", { rank: season.badgeRank }),
    ],
  ];
  return (
    <Card testID="quest-season" className="overflow-hidden">
      {/* Drawn by hand: the head of the season's card, on its colour. */}
      <View className="flex-row items-center gap-4 bg-brand p-5">
        {season.badge && (
          <Pressable
            accessibilityLabel={badgeName(season.badge)}
            onPress={() => season.badge && router.push(`/quest/badges/${season.badge.key}`)}
          >
            <BadgeMedal badge={season.badge} owned size="md" />
          </Pressable>
        )}
        <View className="flex-1 gap-1">
          <Text className="text-xs font-black text-on-brand" style={{ opacity: 0.8 }}>
            {t("season.title")}
          </Text>
          <Text className="text-xl font-black text-on-brand">{text(season.name)}</Text>
          <Text className="text-sm font-bold text-on-brand">
            {`${formatDay(season.startsOn, i18n.language)} – ${formatDay(season.endsOn, i18n.language)}`}
          </Text>
          {season.endsAt && (
            <Chip tone="paper">
              {t("season.endsIn", { left: left(toMillis(season.endsAt), now) })}
            </Chip>
          )}
        </View>
      </View>
      <View className="border-t-2 border-ink p-4">
        <StatTiles>
          {stats.map(([label, value]) => (
            <StatTile key={label} label={label} value={value} />
          ))}
        </StatTiles>
      </View>
      <Text
        className={`border-t-2 border-line px-4 py-3 text-sm font-bold ${standing === "winning" ? "text-success" : "text-ink-soft"}`}
      >
        {standing === "noContest"
          ? t("season.noContest")
          : standing === "winning"
            ? t("season.winning")
            : t("season.chasing", { rank: season.badgeRank })}
      </Text>
    </Card>
  );
}

/** How earlier seasons ended. */
function SeasonResults() {
  const { t, i18n } = useTranslation("quest");
  const text = useLocalized();
  const query = useInfiniteQuery(rankingQueries.seasonResults(leaderboardClient));
  const seasons = query.data?.pages.flatMap((page) => page.seasons) ?? [];
  useHeld(query);
  if (query.isLoadingError)
    return (
      <View className="gap-3">
        <Heading>{t("season.past")}</Heading>
        <NotRead query={query} namespace="quest" compact />
      </View>
    );
  if (seasons.length === 0) return null;
  return (
    <View className="gap-3">
      <Heading>{t("season.past")}</Heading>
      <Section>
        {seasons.map((season) => (
          <Row
            key={season.id}
            leading={
              season.badge && <BadgeMedal badge={season.badge} owned={season.badgeWon} size="sm" />
            }
            title={text(season.name)}
            note={[
              t("xp.amount", { xp: formatNumber(i18n.language, Number(season.xp)) }),
              season.badgeWon ? t("season.won") : "",
            ]
              .filter(Boolean)
              .join(" · ")}
            trailing={
              <Text className="font-black text-ink">
                {season.rank > 0
                  ? t("season.rankOf", { rank: season.rank, size: season.groupSize })
                  : "–"}
              </Text>
            }
          />
        ))}
      </Section>
      <LoadMore button query={query} />
    </View>
  );
}
