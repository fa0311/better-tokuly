import { useQuery } from "@tanstack/react-query";
import { geo } from "@tokuly/api";
import {
  explorerLevel,
  flagEmoji,
  footprintsWithheld,
  formatPercent,
  regionLevel,
  regionName,
  topRegion,
} from "@tokuly/core/footprints";
import { formatNumber } from "@tokuly/core/format";
import { personQuery } from "@tokuly/core/profile";
import { unreadBecause } from "@tokuly/core/query";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Card } from "#/components/card";
import { ChoiceChips } from "#/components/choice-chips";
import { StatTile, StatTiles } from "#/components/facts";
import { UserFace, useNameOf } from "#/components/identity";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { ProgressBar } from "#/components/progress-bar";
import { type Circle, type RankedPerson, RankingList, RankingPicker } from "#/components/ranking";
import { Tabs } from "#/components/tabs";
import { Nothing } from "#/features/create/nothing";
import { GazetteerCredit } from "#/features/history/parts";
import { useMe } from "#/features/session/store";
import { profileClient } from "#/lib/api";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { NS, useFootprintStats, useLeaderboard } from "./data";
import { useNewLevels } from "./level-ups";
import { FootprintsRecap } from "./recap";

/** The parts of one's own numbers, a tab of the sheet each. */
export type NumbersPart = "record" | "regions" | "ranking";

/**
 * One's own あしあと in numbers, for the sheet of the map's layer: the scratch map as a game, with
 * levels, what is new since the last look, the regions and the ranking.
 */
export function MyNumbers({
  part,
  onPart,
  onPerson,
}: {
  part: NumbersPart;
  onPart(part: NumbersPart): void;
  /** Somebody in the ranking: their あしあと on the map. */
  onPerson(userId: string): void;
}) {
  const stats = useFootprintStats();
  const [board, setBoard] = useState("world");
  useNewLevels(stats.data);
  if (notRead(stats)) return <NotRead compact query={stats} namespace={NS} />;
  const regions = stats.data.regions;
  if (part === "ranking")
    return (
      <Leaderboard
        regions={regions.flatMap((stat) => (stat.region ? [stat.region] : []))}
        regionId={board}
        onRegion={setBoard}
        onPerson={onPerson}
      />
    );
  if (Number(stats.data.totalCellCount) === 0)
    return (
      <View className="gap-4">
        <Nothing of="footprints" />
        <PrivacyNote />
      </View>
    );
  if (part === "regions")
    return (
      <View className="gap-4">
        <RegionList
          stats={regions}
          onPick={(regionId) => {
            setBoard(regionId);
            onPart("ranking");
          }}
        />
        {regions.length > 0 && <GazetteerCredit />}
      </View>
    );
  return (
    <View className="gap-4">
      <Hero stats={stats.data} />
      <FootprintsRecap always />
      <PrivacyNote />
    </View>
  );
}

function PrivacyNote() {
  const { t } = useTranslation(NS);
  return <Text className="text-center text-xs text-ink-faint">{t("privacyNote")}</Text>;
}

/** Somebody's あしあと in numbers, as far as they show them. */
export function PersonNumbers({ userId }: { userId: string }) {
  const nameOf = useNameOf();
  const { t } = useTranslation(NS);
  const profile = useQuery(personQuery(profileClient, userId));
  const stats = useFootprintStats(userId);
  const user = profile.data?.profile?.user;
  const name = nameOf({ user });
  const regions = stats.data?.regions ?? [];
  const total = Number(stats.data?.totalCellCount ?? 0);

  // Kept to themselves is an answer of its own.
  const withheld = footprintsWithheld(stats.error);
  const reads = withheld ? [profile] : [profile, stats];
  if (unreadBecause(...reads)) return <NotRead compact query={reads} namespace={NS} />;
  if (withheld)
    return (
      <EmptyState
        emoji="🤫"
        title={t("friend.privateTitle", { name })}
        body={t("friend.privateBody")}
      />
    );
  return (
    <View className="gap-4">
      {user && (
        <View className="flex-row items-center gap-3">
          <UserFace user={user} size="lg" outlined />
          <View className="min-w-0 flex-1">
            <Text className="text-lg font-black text-ink">
              {total > 0 ? t("friend.summary", { count: total }) : t("friend.none", { name })}
            </Text>
            {total > 0 && (
              <Text className="text-xs font-bold text-ink-faint">
                Lv.{explorerLevel(total).level} {t(`titles.${explorerLevel(total).title}`)}・
                {t("friend.countries", { count: stats.data?.countryCount ?? 0 })}
              </Text>
            )}
          </View>
        </View>
      )}
      <RegionList stats={regions} />
      {regions.length > 0 && <GazetteerCredit />}
    </View>
  );
}

function Hero({ stats }: { stats: geo.GetFootprintStatsResponse }) {
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const total = Number(stats.totalCellCount);
  const explorer = explorerLevel(total);
  const top = topRegion(stats.regions);
  const km2 = stats.world?.exploredKm2 ?? 0;
  return (
    <View testID="footprints-hero" className="gap-4">
      {top?.region && (
        <Heading level={1}>
          {t("hero.headline", {
            region: regionName(top.region, i18n.language),
            percent: formatPercent(top.percent),
          })}
        </Heading>
      )}
      <View className="flex-row items-center gap-4">
        <View
          testID="footprints-level"
          className="size-16 items-center justify-center rounded-2xl bg-lime"
          style={sticker(colors)}
        >
          <Text className="text-[10px] font-black" style={{ color: INK_ON_BRIGHT }}>
            Lv.
          </Text>
          <Text className="text-2xl font-black" style={{ color: INK_ON_BRIGHT }}>
            {explorer.level}
          </Text>
        </View>
        <View className="min-w-0 flex-1 gap-1.5">
          <Text numberOfLines={1} className="font-black text-ink">
            {t(`titles.${explorer.title}`)}
          </Text>
          <View className="flex-row">
            <ProgressBar tone="lime" value={explorer.progress} label={t("hero.levelProgress")} />
          </View>
          <Text className="text-xs font-bold text-ink-soft">
            {t("hero.toNext", { count: explorer.next - total, level: explorer.level + 1 })}
          </Text>
        </View>
      </View>
      <StatTiles>
        <StatTile label={t("hero.cells")} value={formatNumber(i18n.language, total)} />
        <StatTile
          label={t("hero.countries", { count: stats.countryCount })}
          value={String(stats.countryCount)}
        />
        <StatTile label={t("hero.area")} value={`${km2.toFixed(km2 < 100 ? 1 : 0)} km²`} />
      </StatTiles>
    </View>
  );
}

type Kind = "admin1" | "country";

/** Percent explored per prefecture and per country, each with its level and the way to the next. */
function RegionList({
  stats,
  onPick,
}: {
  stats: geo.RegionStat[];
  /** One's own list: a row leads to that region's ranking. */
  onPick?(regionId: string): void;
}) {
  const { t, i18n } = useTranslation(NS);
  const [kind, setKind] = useState<Kind>("admin1");
  const admin1 = stats.filter((stat) => stat.region?.kind === geo.RegionKind.ADMIN1);
  const countries = stats.filter((stat) => stat.region?.kind === geo.RegionKind.COUNTRY);
  const shown = kind === "admin1" && admin1.length > 0 ? admin1 : countries;
  if (stats.length === 0) return null;
  return (
    <View testID="footprints-regions" className="gap-3">
      {admin1.length > 0 && countries.length > 0 && (
        <Tabs<Kind>
          testID="footprints-regions-kind"
          items={[
            { value: "admin1", label: t("regions.admin1") },
            { value: "country", label: t("regions.country") },
          ]}
          value={kind}
          onChange={setKind}
        />
      )}
      {shown.map((stat) => {
        const region = stat.region;
        if (!region) return null;
        const level = regionLevel(stat.percent);
        return (
          <Pressable
            key={region.id}
            testID={`footprints-region-${region.id}`}
            accessibilityRole={onPick && "button"}
            disabled={!onPick}
            onPress={() => onPick?.(region.id)}
            className="active:opacity-80"
          >
            <Card className="gap-3 p-4">
              <View className="flex-row items-center gap-3">
                <Text className="text-3xl">{flagEmoji(region.countryCode)}</Text>
                <View className="min-w-0 flex-1">
                  <Text numberOfLines={1} className="font-black text-ink">
                    {regionName(region, i18n.language)}
                  </Text>
                  <Text className="text-xs font-bold text-ink-faint">
                    {t("regions.cells", {
                      count: Number(stat.cellCount),
                      km2: stat.exploredKm2.toFixed(stat.exploredKm2 < 10 ? 1 : 0),
                    })}
                  </Text>
                </View>
                {/* Drawn by hand: a region's share over its level, at the end of its card. */}
                <View className="items-end">
                  <Text className="text-xl font-black text-ink">{formatPercent(stat.percent)}</Text>
                  <Text className="overflow-hidden rounded-full bg-brand-soft px-2 text-xs font-black text-brand-strong">
                    Lv.{level.level}
                  </Text>
                </View>
              </View>
              <View className="flex-row">
                <ProgressBar
                  tone="lime"
                  value={level.progress}
                  label={t("regions.progressLabel", { region: regionName(region, i18n.language) })}
                />
              </View>
              <Text className="text-xs font-bold text-ink-soft">
                {level.progress >= 1 && level.nextPercent === 100
                  ? t("regions.complete")
                  : t("regions.next", { percent: formatPercent(level.nextPercent) })}
                {stat.friendRank > 0
                  ? `・${t("regions.friendRank", { rank: stat.friendRank })}`
                  : ""}
              </Text>
            </Card>
          </Pressable>
        );
      })}
    </View>
  );
}

/** The ranking among friends or everyone who shows their footprints, by region. */
function Leaderboard({
  regions,
  regionId,
  onRegion,
  onPerson,
}: {
  regions: geo.Region[];
  regionId: string;
  onRegion(regionId: string): void;
  onPerson(userId: string): void;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation(NS);
  const me = useMe();
  const [circle, setCircle] = useState<Circle>("friends");
  const board = useLeaderboard(
    regionId,
    circle === "friends" ? geo.LeaderboardScope.FRIENDS : geo.LeaderboardScope.GLOBAL,
  );
  const { data } = board;
  const choices = [{ id: "world", name: t("leaderboard.world") }].concat(
    regions
      // The best known, and the one that was picked from the list of all.
      .filter(({ id }, index) => index < 6 || id === regionId)
      .map((region) => ({ id: region.id, name: regionName(region, i18n.language) })),
  );
  const person = (entry: geo.LeaderboardEntry): RankedPerson => {
    const { user, rank } = entry;
    const self = user !== undefined && user.id === me?.user?.id;
    return {
      user,
      rank,
      me: self,
      value: formatPercent(entry.percent),
      note: t("leaderboard.cells", { count: Number(entry.cellCount) }),
      ...(user && !self
        ? {
            onOpen: () => onPerson(user.id),
            opens: t("leaderboard.open", { name: nameOf({ user }) }),
          }
        : {}),
    };
  };
  return (
    <View testID="footprints-leaderboard" className="gap-3">
      <ChoiceChips
        testID="footprints-board"
        label={t("leaderboard.region")}
        options={choices.map((choice) => ({ value: choice.id, label: choice.name }))}
        value={regionId}
        onChange={onRegion}
      />
      <RankingPicker circle={{ value: circle, onChange: setCircle }} />
      <RankingList
        label={t("leaderboard.title")}
        read={board}
        namespace={NS}
        entries={data?.entries.map(person)}
        mine={data?.me && person(data.me)}
        waiting={board.isPlaceholderData}
        empty={
          <EmptyState emoji="🏝️" title={t("leaderboard.empty")} body={t("leaderboard.emptyBody")} />
        }
        invite={circle === "friends" ? t("leaderboard.lonely") : undefined}
      />
    </View>
  );
}
