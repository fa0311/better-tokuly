import { createFileRoute, redirect } from "@tanstack/react-router";

/** `/footprints` and `/footprints?user=<id>`: the map with あしあと on, one's own or that person's. */
export const Route = createFileRoute("/_app/footprints")({
  validateSearch: (search: Record<string, unknown>): { user?: string } =>
    typeof search.user === "string" && search.user ? { user: search.user } : {},
  beforeLoad: ({ search }) => {
    throw redirect({ to: "/map", search: { footprints: search.user ?? "me" }, replace: true });
  },
});
