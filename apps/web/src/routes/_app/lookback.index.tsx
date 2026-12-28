import { createFileRoute } from "@tanstack/react-router";
import { parseLookback } from "@tokuly/core/lookback/address";
import { LookbackScreen } from "#/features/lookback/month-screen";

/** ふりかえり, one's own past by the month: `?kind=story&month=2026-10`, the nights of the visits `&nights=1`. */
export const Route = createFileRoute("/_app/lookback/")({
  validateSearch: parseLookback,
  component: LookbackPage,
});

function LookbackPage() {
  return <LookbackScreen {...Route.useSearch()} />;
}
