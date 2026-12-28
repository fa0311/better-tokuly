import { createFileRoute, redirect } from "@tanstack/react-router";
import { HistoryScreen } from "#/features/history/history-screen";

/**
 * Where りれき was: its days and its visits are kinds of ふりかえり, its numbers (`?tab=stats`) are
 * here.
 */
export const Route = createFileRoute("/_app/history/")({
  validateSearch: ({ tab }: Record<string, unknown>): { tab?: "visits" | "nights" | "stats" } =>
    tab === "visits" || tab === "nights" || tab === "stats" ? { tab } : {},
  beforeLoad: ({ search: { tab } }) => {
    if (tab === "stats") return;
    throw redirect({
      to: "/lookback",
      search: tab
        ? { kind: "visit", ...(tab === "nights" && { nights: true }) }
        : { kind: "route" },
      replace: true,
    });
  },
  component: HistoryScreen,
});
