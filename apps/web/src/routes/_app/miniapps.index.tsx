import { createFileRoute } from "@tanstack/react-router";
import { StoreScreen } from "#/features/miniapps/store-screen";

export const Route = createFileRoute("/_app/miniapps/")({
  validateSearch: (search: Record<string, unknown>): { q?: string } => ({
    q: search.q ? String(search.q).slice(0, 50) : undefined,
  }),
  component: Store,
});

function Store() {
  return <StoreScreen query={Route.useSearch().q} />;
}
