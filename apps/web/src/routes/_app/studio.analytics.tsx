import { createFileRoute } from "@tanstack/react-router";
import { parseNumbers } from "@tokuly/core/video/numbers";
import { NumbersScreen } from "#/features/creator-studio/numbers-screen";

/** A channel's numbers: `?kind=shorts|streams`, one short's with `?short=<id>`, `?span=` for the span. */
export const Route = createFileRoute("/_app/studio/analytics")({
  validateSearch: parseNumbers,
  component: NumbersPage,
});

function NumbersPage() {
  // The router keeps what an address says and `parseNumbers` does not know (`?kind=` of nothing).
  const search = parseNumbers({ ...Route.useSearch() });
  const navigate = Route.useNavigate();
  return (
    <NumbersScreen
      search={search}
      onSearchChange={(next) =>
        void navigate({ search: parseNumbers({ ...next }), replace: true, resetScroll: false })
      }
    />
  );
}
