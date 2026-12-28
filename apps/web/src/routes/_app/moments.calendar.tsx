import { createFileRoute, redirect } from "@tanstack/react-router";
import { parseLookback } from "@tokuly/core/lookback/address";

/** An earlier address of one's own moments (`?month=2026-10`): a kind of ふりかえり. */
export const Route = createFileRoute("/_app/moments/calendar")({
  validateSearch: ({ month }: Record<string, unknown>) => parseLookback({ month }),
  beforeLoad: ({ search }) => {
    throw redirect({ to: "/lookback", search: { ...search, kind: "moment" }, replace: true });
  },
});
