import { createFileRoute, redirect } from "@tanstack/react-router";

/** `/history/<YYYY-MM-DD>`: an earlier address of the day, which holds all of it now. */
export const Route = createFileRoute("/_app/history/$date")({
  beforeLoad: ({ params }) => {
    throw redirect({ to: "/lookback/$date", params, replace: true });
  },
});
