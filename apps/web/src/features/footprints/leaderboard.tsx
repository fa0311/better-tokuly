import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { geo } from "@tokuly/api";
import { footprintQueries, formatPercent } from "@tokuly/core/footprints";
import { UserName, useNameOf } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { SelectField } from "#/components/ui/select";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { footprintClient, regionName } from "./api";

const MEDALS = ["🥇", "🥈", "🥉"];
type Scope = "friends" | "global";

/** Which ranking: of a region (`world`, or its ID), among whom. */
export interface Board {
  regionId: string;
  scope: Scope;
}
export const FIRST_BOARD: Board = { regionId: "world", scope: "friends" };

/** Who has explored the most of a region: among friends, or everyone who shows their map. */
export function Leaderboard({
  regions,
  board,
  onBoard,
}: {
  /** Regions to choose from (the caller's own); the world is always offered. */
  regions: geo.Region[];
  board: Board;
  onBoard(board: Board): void;
}) {
  const { regionId, scope } = board;
  const { t, i18n } = useTranslation("footprints");
  const me = useMe();
  const scopeValue =
    scope === "friends" ? geo.LeaderboardScope.FRIENDS : geo.LeaderboardScope.GLOBAL;
  const query = useQuery(footprintQueries.leaderboard(footprintClient, regionId, scopeValue));
  const data = query.data;

  const entries = data?.entries ?? [];
  const mine = data?.me;
  const mineListed = mine?.user && entries.some((entry) => entry.user?.id === mine.user?.id);
  // Alone on the board is not a ranking yet.
  const lonely = scope === "friends" && entries.length <= 1;

  return (
    <section aria-label={t("leaderboard.title")}>
      <div className="flex flex-col gap-3">
        <SelectField
          label={t("leaderboard.region")}
          value={regionId}
          onChange={(next) => onBoard({ ...board, regionId: next })}
          options={[
            { value: "world", label: t("leaderboard.world") },
            ...regions.map((region) => ({
              value: region.id,
              label: regionName(region, i18n.language),
            })),
          ]}
        />
        <ChoiceChips
          label={t("common:choose.show")}
          options={[
            { value: "friends", label: t("leaderboard.friends") },
            { value: "global", label: t("leaderboard.global") },
          ]}
          value={scope}
          onChange={(next) => onBoard({ ...board, scope: next })}
        />
      </div>

      <div className="sticker mt-3 rounded-card bg-surface p-2">
        {notRead(query) ? (
          <NotRead
            query={query}
            namespace="footprints"
            loading={
              <div className="flex flex-col gap-2 p-2">
                <Skeleton className="h-12" />
                <Skeleton className="h-12" />
              </div>
            }
          />
        ) : entries.length === 0 ? (
          <EmptyState emoji="🏝️" title={t("leaderboard.empty")} body={t("leaderboard.emptyBody")} />
        ) : (
          <ol>
            {entries.map((entry) => (
              <Row
                key={entry.user?.id ?? entry.rank}
                entry={entry}
                self={entry.user?.id === me?.user?.id}
              />
            ))}
            {mine?.user && !mineListed && (
              <>
                <li className="px-4 py-1 text-center text-ink-faint" aria-hidden>
                  ⋯
                </li>
                <Row entry={mine} self />
              </>
            )}
          </ol>
        )}
        {!query.isPending && lonely && (
          <div className="m-2 flex items-center gap-3 rounded-2xl bg-surface-2 p-3">
            <span className="text-2xl" aria-hidden>
              👯
            </span>
            <p className="min-w-0 flex-1 text-sm font-bold text-ink-soft">
              {t("leaderboard.lonely")}
            </p>
            <Link
              to="/friends"
              search={{ tab: "find" }}
              className="pressable sticker-sm inline-flex h-9 shrink-0 items-center rounded-full bg-lime px-4 text-sm font-black text-[#17122b]"
            >
              {t("leaderboard.addFriends")}
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

function Row({ entry, self }: { entry: geo.LeaderboardEntry; self: boolean }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("footprints");
  const user = entry.user;
  if (!user) return null;
  const body = (
    <>
      <span className="w-8 shrink-0 text-center text-lg font-black tabular-nums">
        {MEDALS[entry.rank - 1] ?? entry.rank}
      </span>
      <Avatar user={user} size="md" />
      <span className="min-w-0 flex-1 text-left">
        <span className="block truncate font-bold">
          <UserName user={user} link={false} />
          {self && (
            <span className="ml-1.5 rounded-full bg-brand px-1.5 py-0.5 text-[10px] font-black text-on-brand">
              {t("leaderboard.you")}
            </span>
          )}
        </span>
        <span className="block truncate text-xs font-bold text-ink-faint">
          {t("leaderboard.cells", { count: Number(entry.cellCount) })}
        </span>
      </span>
      <span className="shrink-0 font-black tabular-nums">{formatPercent(entry.percent)}</span>
    </>
  );
  const classes = cn(
    "flex w-full items-center gap-3 rounded-2xl px-3 py-2.5",
    self ? "bg-brand-soft" : "transition-colors hover:bg-surface-2",
  );
  return (
    <li>
      {self ? (
        <div className={classes}>{body}</div>
      ) : (
        <Link
          to="/map"
          search={{ footprints: user.id }}
          // Another person's on the same layer: back leaves the layer.
          replace
          className={classes}
          aria-label={t("leaderboard.open", { name: nameOf({ user }) })}
        >
          {body}
        </Link>
      )}
    </li>
  );
}
