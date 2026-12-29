import { keepPreviousData, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { type quest, toMillis } from "@tokuly/api";
import { formatNumber } from "@tokuly/core/format";
import {
  chosenBoard,
  formatDay,
  PERIOD_KEY,
  rankingQueries,
  seasonStanding,
} from "@tokuly/core/quest";
import { rankingDates } from "@tokuly/core/ranking";
import { useNameOf } from "#/components/identity";
import { Heading } from "#/components/ui/block";
import { Held } from "#/components/ui/held";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { type RankedPerson, RankingList, RankingPicker } from "#/components/ui/ranking";
import { Row, Section } from "#/components/ui/row";
import { Tabs } from "#/components/ui/tabs";
import { Nothing } from "#/features/create/nothing";
import { useAccountNow } from "#/lib/account-time";
import { cn } from "#/lib/cn";
import { useRemainingText } from "#/lib/remaining";
import { useTranslation } from "#/lib/use-translation";
import { leaderboardClient, useLocalized } from "./api";
import { BadgeMedal, LevelPill, TitlePill, useBadgeName } from "./parts";

export interface RankingSearch {
  board?: string;
  period?: "week" | "season" | "allTime";
}

/**
 * `/quest/ranking`: the running season (a calendar month of XP among
 * friends, with its badge and countdown) and the boards — XP by week, season
 * or all time, and the longest streak. Only the player and their friends are
 * ever listed.
 */
export function RankingScreen({
  search,
  onSearch,
}: {
  search: RankingSearch;
  onSearch(search: RankingSearch): void;
}) {
  const { t } = useTranslation("quest");
  const text = useLocalized();
  const boards = useQuery(rankingQueries.boards(leaderboardClient));
  const chosen = chosenBoard(boards.data, search.board, search.period);
  const board = chosen?.board;
  const period = chosen?.period;

  return (
    <Page title={t("title")} section="quest">
      <div className="grid gap-7 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start">
        <div className="flex flex-col gap-7">
          <SeasonCard />
          <SeasonResults />
        </div>

        <section aria-label={t("ranking.boards")} className="beside-lg">
          <Heading>{t("ranking.boards")}</Heading>
          {notRead(boards) ? (
            <NotRead
              query={boards}
              namespace="quest"
              loading={
                <Held>
                  <Skeleton className="mt-3 h-48" />
                </Held>
              }
            />
          ) : !board || period === undefined ? (
            <EmptyState emoji="🏝️" title={t("ranking.noBoards")} />
          ) : (
            <>
              <Tabs
                className="mt-3"
                items={(boards.data ?? []).map((item) => ({
                  value: item.key,
                  label: `${item.emoji} ${text(item.name)}`,
                }))}
                value={board.key}
                onChange={(key) => onSearch({ board: key })}
              />
              <RankingPicker
                className="mt-2"
                periods={{
                  of: board.periods.map((item) => PERIOD_KEY[item]),
                  value: PERIOD_KEY[period],
                  onChange: (value) => onSearch({ board: board.key, period: value }),
                }}
              />
              <Board board={board} period={period} />
            </>
          )}
        </section>
      </div>
    </Page>
  );
}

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
        <span className="mt-0.5 flex min-w-0 items-center gap-1.5">
          <LevelPill level={entry.level} />
          {title && <TitlePill title={title} className="min-w-0 shrink" />}
        </span>
      ),
      ...(user && !user.deleted
        ? {
            to: { to: "/quest/u/$handle", params: { handle: user.handle } },
            opens: t("profile.open", { name: nameOf({ user }) }),
          }
        : {}),
    };
  };
  return (
    <div className="mt-3">
      <RankingList
        label={text(board.name)}
        read={read}
        namespace="quest"
        entries={data?.entries.map(person)}
        mine={data?.me && person(data.me)}
        waiting={read.isPlaceholderData}
        dates={
          data?.periodStart && data.periodEnd
            ? {
                text: t(
                  "common:ranking.dates",
                  rankingDates(data.periodStart, data.periodEnd, i18n.language),
                ),
              }
            : undefined
        }
        empty={<Nothing of="questRanking" />}
        invite={t("ranking.lonely")}
      />
    </div>
  );
}

/** The season that is running: the badge to win, where the player stands, and how long is left. */
function SeasonCard() {
  const { t, i18n } = useTranslation("quest");
  const text = useLocalized();
  const badgeName = useBadgeName();
  const left = useRemainingText();
  const { ms: now } = useAccountNow(60_000);
  const read = useQuery(rankingQueries.season(leaderboardClient));
  const season = read.data;

  if (read.isLoadingError)
    return (
      <section aria-label={t("season.title")}>
        <NotRead query={read} namespace="quest" compact />
      </section>
    );
  if (read.isPending) {
    // The card of a season nobody contests yet.
    return (
      <Held>
        <section
          aria-label={t("season.title")}
          aria-busy
          className="sticker overflow-hidden rounded-card bg-surface"
        >
          {/* Drawn by hand: the head of the season's card while it is read. */}
          <div className="flex items-center gap-4 bg-surface-2 p-5">
            <Skeleton className="size-24 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-black text-ink-soft">{t("season.title")}</p>
              <Skeleton className="w-2/3 text-xl leading-tight font-black">&nbsp;</Skeleton>
              <Skeleton className="mt-1 w-1/2 text-sm font-bold">&nbsp;</Skeleton>
              <p
                aria-hidden
                className="mt-1.5 inline-block animate-pulse rounded-full bg-surface-3 px-2.5 py-0.5 text-xs font-black text-transparent select-none"
              >
                {t("season.endsIn", { left: "00" })}
              </p>
            </div>
          </div>
          <dl className="grid grid-cols-3 divide-x-2 divide-line border-t-2 border-ink text-center">
            {[t("season.xp"), t("season.rank"), t("season.badgeLine")].map((label) => (
              <div key={label} className="flex flex-col-reverse px-2 py-3">
                <dt className="text-xs font-bold text-ink-faint">{label}</dt>
                <dd className="text-lg font-black text-ink-faint">–</dd>
              </div>
            ))}
          </dl>
          <div className="border-t-2 border-line px-4 py-3 text-sm font-bold">
            <Skeleton>{t("season.noContest")}</Skeleton>
          </div>
        </section>
      </Held>
    );
  }
  if (!season) return null;
  const standing = seasonStanding(season);
  const contest = standing !== "noContest";
  const winning = standing === "winning";
  return (
    <section
      aria-label={t("season.title")}
      className="sticker overflow-hidden rounded-card bg-surface"
    >
      {/* Drawn by hand: the head of the season's card, on its colour. */}
      <div className="flex items-center gap-4 bg-brand p-5 text-on-brand">
        {season.badge && (
          <Link
            to="/quest/badges/$key"
            params={{ key: season.badge.key }}
            aria-label={badgeName(season.badge)}
            className="shrink-0"
          >
            <BadgeMedal badge={season.badge} owned size="lg" />
          </Link>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-xs font-black opacity-80">{t("season.title")}</p>
          {/* Drawn by hand: its name, on the colour. */}
          <h2 className="text-xl leading-tight font-black">{text(season.name)}</h2>
          <p className="mt-1 text-sm font-bold">
            {formatDay(season.startsOn, i18n.language)} – {formatDay(season.endsOn, i18n.language)}
          </p>
          {season.endsAt && (
            <p className="mt-1.5 inline-block rounded-full bg-surface px-2.5 py-0.5 text-xs font-black text-ink">
              {t("season.endsIn", { left: left(toMillis(season.endsAt), now) })}
            </p>
          )}
        </div>
      </div>
      <dl className="grid grid-cols-3 divide-x-2 divide-line border-t-2 border-ink text-center">
        <div className="flex flex-col-reverse px-2 py-3">
          <dt className="text-xs font-bold text-ink-faint">{t("season.xp")}</dt>
          <dd className="text-lg font-black tabular-nums">
            {formatNumber(i18n.language, Number(season.xp))}
          </dd>
        </div>
        <div className="flex flex-col-reverse px-2 py-3">
          <dt className="text-xs font-bold text-ink-faint">{t("season.rank")}</dt>
          <dd className="text-lg font-black tabular-nums">
            {season.rank > 0
              ? t("season.rankOf", { rank: season.rank, size: season.groupSize })
              : "–"}
          </dd>
        </div>
        <div className="flex flex-col-reverse px-2 py-3">
          <dt className="text-xs font-bold text-ink-faint">{t("season.badgeLine")}</dt>
          <dd className="text-lg font-black tabular-nums">
            {contest ? t("season.topN", { rank: season.badgeRank }) : "–"}
          </dd>
        </div>
      </dl>
      <p
        className={cn(
          "border-t-2 border-line px-4 py-3 text-sm font-bold",
          winning ? "text-success" : "text-ink-soft",
        )}
      >
        {!contest
          ? t("season.noContest")
          : winning
            ? t("season.winning")
            : t("season.chasing", { rank: season.badgeRank })}
      </p>
    </section>
  );
}

/** How earlier seasons ended. */
function SeasonResults() {
  const { t, i18n } = useTranslation("quest");
  const text = useLocalized();
  const query = useInfiniteQuery(rankingQueries.seasonResults(leaderboardClient));
  const seasons = query.data?.pages.flatMap((page) => page.seasons) ?? [];
  if (query.isPending) return <Held />;
  if (query.isLoadingError)
    return (
      <section aria-label={t("season.past")}>
        <Heading>{t("season.past")}</Heading>
        <div className="mt-3">
          <NotRead query={query} namespace="quest" compact />
        </div>
      </section>
    );
  if (seasons.length === 0) return null;
  return (
    <section aria-label={t("season.past")}>
      <Heading>{t("season.past")}</Heading>
      <Section as="ul" className="mt-3">
        {seasons.map((season) => (
          <li key={season.id}>
            <Row
              leading={
                season.badge && (
                  <BadgeMedal badge={season.badge} owned={season.badgeWon} size="sm" />
                )
              }
              title={text(season.name)}
              note={
                <>
                  {t("xp.amount", { xp: formatNumber(i18n.language, Number(season.xp)) })}
                  {season.badgeWon && ` · ${t("season.won")}`}
                </>
              }
              trailing={
                <span className="shrink-0 font-black tabular-nums">
                  {season.rank > 0
                    ? t("season.rankOf", { rank: season.rank, size: season.groupSize })
                    : "–"}
                </span>
              }
            />
          </li>
        ))}
      </Section>
      <LoadMore query={query} />
    </section>
  );
}
