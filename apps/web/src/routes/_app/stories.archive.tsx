import { createFileRoute, redirect } from "@tanstack/react-router";

/** An earlier address of the stories one kept: a kind of ふりかえり. */
export const Route = createFileRoute("/_app/stories/archive")({
  beforeLoad: () => {
    throw redirect({ to: "/lookback", search: { kind: "story" }, replace: true });
  },
});
