import { createFileRoute } from "@tanstack/react-router";
import { parseRecap } from "@tokuly/core/lookback/recap";
import { RecapScreen } from "#/features/lookback/recap-screen";

/** The recap of a month or a year (`?p=2026-10`, `?p=2026`; without it, this month so far), by chapter. */
export const Route = createFileRoute("/_app/recap")({
  validateSearch: (search) => parseRecap(search),
  component: () => <RecapScreen {...Route.useSearch()} />,
});
