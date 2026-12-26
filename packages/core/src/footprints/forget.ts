import type { QueryClient } from "@tanstack/query-core";
import { geo } from "@tokuly/api";
import { forgetQueries, pushTo, withoutUser } from "../query";
import { footprintKeys } from "./keys";

/**
 * A friendship ended: they leave the friends' leaderboards at once, their
 * footprints go, and the leaderboards and the turf on the map are read again.
 */
export function forgetUserFootprints(queryClient: QueryClient, userId: string): Promise<void> {
  const friendsBoards = queryClient.getQueryCache().findAll({
    queryKey: ["geo", "footprints", "leaderboard"],
    predicate: (query) => query.queryKey[4] === geo.LeaderboardScope.FRIENDS,
  });
  for (const { queryKey } of friendsBoards)
    pushTo<geo.GetLeaderboardResponse>(queryClient, queryKey, (board) => {
      const entries = withoutUser(board.entries, userId);
      return entries === board.entries ? board : { ...board, entries };
    });
  for (const { queryKey } of queryClient.getQueryCache().findAll({ queryKey: footprintKeys.turf }))
    pushTo<geo.GetTurfResponse>(queryClient, queryKey, (turf) => turfWithout(turf, userId));
  return forgetQueries(queryClient, [
    footprintKeys.stats(userId),
    ["geo", "footprints", "cells", userId],
    ["geo", "footprints", "leaderboard"],
    footprintKeys.turf,
  ]);
}

/** Turf without one friend: the ground only they knew is nobody's again. */
export function turfWithout(turf: geo.GetTurfResponse, userId: string): geo.GetTurfResponse {
  const gone = turf.friends.findIndex(({ id }) => id === userId);
  if (gone < 0) return turf;
  return {
    ...turf,
    // The others keep their place in the list, which the cells count by.
    cells: turf.cells.flatMap((cell) => {
      if (!cell.best.includes(gone)) return [cell];
      const best = cell.best.filter((index) => index !== gone);
      return cell.mine || best.length + cell.more > 0 ? [{ ...cell, best }] : [];
    }),
  };
}
