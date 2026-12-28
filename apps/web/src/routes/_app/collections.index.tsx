import { createFileRoute, redirect } from "@tanstack/react-router";
import { PublicCollectionsScreen } from "#/features/engagement/collection-screen";

/** `?user=<handle>`: the collections somebody shows to everybody. The caller's own are among what they saved. */
export const Route = createFileRoute("/_app/collections/")({
  validateSearch: (search: Record<string, unknown>): { user?: string } => ({
    user: typeof search.user === "string" && search.user ? search.user : undefined,
  }),
  beforeLoad: ({ search }) => {
    if (!search.user) throw redirect({ to: "/bookmarks", replace: true });
  },
  component: Collections,
});

function Collections() {
  const { user = "" } = Route.useSearch();
  return <PublicCollectionsScreen key={user} handle={user} />;
}
