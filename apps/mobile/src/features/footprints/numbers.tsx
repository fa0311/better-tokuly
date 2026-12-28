import { useQuery } from "@tanstack/react-query";
import { geo, toDate } from "@tokuly/api";
import {
  explorerLevel,
  footprintsWithheld,
  formatPercent,
  personGone,
  regionLevel,
  regionName,
  topRegion,
} from "@tokuly/core/footprints";
import { personQuery } from "@tokuly/core/profile";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { ChoiceChips } from "#/components/choice-chips";
import { UserFace, UserRow, useNameOf } from "#/components/identity";
import { EmptyState, LoadFailed, Spinner } from "#/components/page";
import { Tabs } from "#/components/tabs";
import { Nothing } from "#/features/create/nothing";
import { useAccountTimeZone } from "#/features/history/data";
import { GazetteerCredit } from "#/features/history/parts";
import { useMe } from "#/features/session/store";
import { useFormatDistance } from "#/features/settings/preferences";
import { profileClient } from "#/lib/api";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { NS, useFootprintStats, useLeaderboard, useMarkRecapSeen, useRecap } from "./data";
import { useNewLevels } from "./level-ups";
import { Meter } from "./meter";

const MEDALS = ["🥇", "🥈", "🥉"];

/** The flag of a country code as an emoji. */
const flagEmoji = (code: string) =>
  /^[A-Za-z]{2}$/.test(code)
    ? String.fromCodePoint(
        ...[...code.toUpperCase()].map((letter) => 0x1f1e6 + letter.charCodeAt(0) - 65),
      )
    : "🌏";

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
  if (stats.isPending) return <Spinner />;
  if (stats.isLoadingError)
    return <LoadFailed error={stats.error} namespace={NS} retry={() => void stats.refetch()} />;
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
      <RecapCard />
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

  if (profile.isPending || stats.isPending) return <Spinner />;
  if (personGone(profile.error) || personGone(stats.error))
    return <EmptyState emoji="🧭" title={t("friend.notFound")} />;
  if (footprintsWithheld(stats.error))
    return (
      <EmptyState
        emoji="🤫"
        title={t("friend.privateTitle", { name })}
        body={t("friend.privateBody")}
      />
    );
  if (profile.isLoadingError || stats.isLoadingError)
    return (
      <EmptyState
        emoji="🌀"
        title={t("friend.failedTitle")}
        body={t("friend.failedBody")}
        action={
          <Button
            variant="secondary"
            loading={profile.isFetching || stats.isFetching}
            onPress={() => {
              for (const query of [profile, stats]) if (query.isLoadingError) void query.refetch();
            }}
          >
            {t("friend.retry")}
          </Button>
        }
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
        <Text className="text-2xl font-black text-ink">
          {t("hero.headline", {
            region: regionName(top.region, i18n.language),
            percent: formatPercent(top.percent),
          })}
        </Text>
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
          <Meter value={explorer.progress} label={t("hero.levelProgress")} />
          <Text className="text-xs font-bold text-ink-soft">
            {t("hero.toNext", { count: explorer.next - total, level: explorer.level + 1 })}
          </Text>
        </View>
      </View>
      <View className="flex-row gap-2">
        <Fact label={t("hero.cells")} value={total.toLocaleString()} />
        <Fact
          label={t("hero.countries", { count: stats.countryCount })}
          value={String(stats.countryCount)}
        />
        <Fact label={t("hero.area")} value={`${km2.toFixed(km2 < 100 ? 1 : 0)} km²`} />
      </View>
    </View>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-1 items-center rounded-2xl bg-surface-2 px-2 py-2.5">
      <Text numberOfLines={1} className="text-lg font-black text-ink">
        {value}
      </Text>
      <Text className="text-[11px] font-bold text-ink-faint">{label}</Text>
    </View>
  );
}

/** What was uncovered since the account last looked; "見たよ" starts the next one from now. */
function RecapCard() {
  const { t, i18n } = useTranslation(NS);
  const formatDistance = useFormatDistance();
  const zone = useAccountTimeZone();
  const recap = useRecap();
  const seen = useMarkRecapSeen();
  const count = Number(recap.data?.newCellCount ?? 0);
  if (!recap.data || count === 0) return null;
  const since = toDate(recap.data.since);
  return (
    <Card testID="footprints-recap" tone="sun" className="gap-2 p-4">
      <Text className="text-xs font-black" style={{ color: INK_ON_BRIGHT }}>
        🎁 {t("recap.title")}
        {since
          ? `・${t("recap.since", { date: since.toLocaleDateString(i18n.language, { timeZone: zone, month: "short", day: "numeric" }) })}`
          : ""}
      </Text>
      <Text className="text-2xl font-black" style={{ color: INK_ON_BRIGHT }}>
        {t("recap.cardHeadline", { count })}
      </Text>
      {recap.data.distanceMeters > 0 && (
        <Text className="font-bold" style={{ color: INK_ON_BRIGHT }}>
          👟 {t("recap.distance", { distance: formatDistance(recap.data.distanceMeters) })}
        </Text>
      )}
      {recap.data.newRegions.map((region) => (
        <Text key={region.id} className="font-bold" style={{ color: INK_ON_BRIGHT }}>
          {flagEmoji(region.countryCode)}{" "}
          {t("recap.newRegion", { region: regionName(region, i18n.language) })}
        </Text>
      ))}
      <View className="items-end">
        <Button
          testID="footprints-recap-seen"
          variant="secondary"
          size="sm"
          loading={seen.isPending}
          onPress={() => seen.mutate()}
        >
          {t("mobile:footprints.recapSeen")}
        </Button>
      </View>
    </Card>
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
                <View className="items-end">
                  <Text className="text-xl font-black text-ink">{formatPercent(stat.percent)}</Text>
                  <Text className="overflow-hidden rounded-full bg-brand-soft px-2 text-xs font-black text-brand-strong">
                    Lv.{level.level}
                  </Text>
                </View>
              </View>
              <Meter
                value={level.progress}
                label={t("regions.progressLabel", { region: regionName(region, i18n.language) })}
              />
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

type Scope = "friends" | "global";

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
  const { t, i18n } = useTranslation(NS);
  const me = useMe();
  const [scope, setScope] = useState<Scope>("friends");
  const board = useLeaderboard(
    regionId,
    scope === "friends" ? geo.LeaderboardScope.FRIENDS : geo.LeaderboardScope.GLOBAL,
  );
  const entries = board.data?.entries ?? [];
  const mine = board.data?.me;
  const mineListed = mine?.user && entries.some((entry) => entry.user?.id === mine.user?.id);
  const choices = [{ id: "world", name: t("leaderboard.world") }].concat(
    regions
      // The best known, and the one that was picked from the list of all.
      .filter(({ id }, index) => index < 6 || id === regionId)
      .map((region) => ({ id: region.id, name: regionName(region, i18n.language) })),
  );
  return (
    <View testID="footprints-leaderboard" className="gap-3">
      <Tabs<Scope>
        testID="footprints-scope"
        items={[
          { value: "friends", label: t("leaderboard.friends") },
          { value: "global", label: t("leaderboard.global") },
        ]}
        value={scope}
        onChange={setScope}
      />
      <ChoiceChips
        testID="footprints-board"
        label={t("leaderboard.title")}
        options={choices.map((choice) => ({ value: choice.id, label: choice.name }))}
        value={regionId}
        onChange={onRegion}
      />
      <Card className="p-2">
        {board.isPending ? (
          <Spinner />
        ) : board.isLoadingError ? (
          <LoadFailed error={board.error} namespace={NS} retry={() => void board.refetch()} />
        ) : entries.length === 0 ? (
          <EmptyState emoji="🏝️" title={t("leaderboard.empty")} body={t("leaderboard.emptyBody")} />
        ) : (
          <>
            {entries.map((entry) => (
              <BoardRow
                key={entry.user?.id ?? entry.rank}
                entry={entry}
                self={entry.user?.id === me?.user?.id}
                onPerson={onPerson}
              />
            ))}
            {mine?.user && !mineListed && (
              <>
                <Text className="text-center text-ink-faint">⋯</Text>
                <BoardRow entry={mine} self onPerson={onPerson} />
              </>
            )}
          </>
        )}
        {board.isSuccess && scope === "friends" && entries.length <= 1 && (
          <View className="m-2 flex-row items-center gap-3 rounded-2xl bg-surface-2 p-3">
            <Text className="text-2xl">👯</Text>
            <Text className="flex-1 text-sm font-bold text-ink-soft">
              {t("leaderboard.lonely")}
            </Text>
            <Button size="sm" variant="lime" onPress={() => router.push("/add-friend")}>
              {t("leaderboard.addFriends")}
            </Button>
          </View>
        )}
      </Card>
    </View>
  );
}

function BoardRow({
  entry,
  self,
  onPerson,
}: {
  entry: geo.LeaderboardEntry;
  self: boolean;
  onPerson(userId: string): void;
}) {
  const { t } = useTranslation(NS);
  const user = entry.user;
  if (!user) return null;
  return (
    <UserRow
      testID={`footprints-rank-${user.id}`}
      user={user}
      selected={self}
      link={false}
      onPress={self ? undefined : () => onPerson(user.id)}
      detail={self ? t("leaderboard.you") : undefined}
      note={t("leaderboard.cells", { count: Number(entry.cellCount) })}
      leading={
        <Text className="w-8 text-center text-lg font-black text-ink">
          {MEDALS[entry.rank - 1] ?? entry.rank}
        </Text>
      }
    >
      <Text className="font-black text-ink">{formatPercent(entry.percent)}</Text>
    </UserRow>
  );
}
