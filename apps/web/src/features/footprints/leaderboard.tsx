import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { geo } from "@tokuly/api";
import { footprintQueries, formatPercent } from "@tokuly/core/footprints";
import { useNameOf } from "#/components/identity";
import { EmptyState } from "#/components/ui/page";
import {
  type Circle,
  type RankedPerson,
  RankingList,
  RankingPicker,
} from "#/components/ui/ranking";
import { SelectField } from "#/components/ui/select";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { footprintClient, regionName } from "./api";

/** Which ranking: of a region (`world`, or its ID), among whom. */
export interface Board {
  regionId: string;
  scope: Circle;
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
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("footprints");
  const me = useMe();
  const scopeValue =
    scope === "friends" ? geo.LeaderboardScope.FRIENDS : geo.LeaderboardScope.GLOBAL;
  const read = useQuery({
    ...footprintQueries.leaderboard(footprintClient, regionId, scopeValue),
    placeholderData: keepPreviousData,
  });
  const { data } = read;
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
            // Another person's on the same layer: back leaves the layer.
            to: { to: "/map", search: { footprints: user.id }, replace: true },
            opens: t("leaderboard.open", { name: nameOf({ user }) }),
          }
        : {}),
    };
  };

  return (
    <section aria-label={t("leaderboard.title")} className="flex flex-col gap-3">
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
      <RankingPicker
        circle={{ value: scope, onChange: (next) => onBoard({ ...board, scope: next }) }}
      />
      <RankingList
        label={t("leaderboard.title")}
        read={read}
        namespace="footprints"
        entries={data?.entries.map(person)}
        mine={data?.me && person(data.me)}
        waiting={read.isPlaceholderData}
        empty={
          <EmptyState emoji="🏝️" title={t("leaderboard.empty")} body={t("leaderboard.emptyBody")} />
        }
        invite={scope === "friends" ? t("leaderboard.lonely") : undefined}
      />
    </section>
  );
}
