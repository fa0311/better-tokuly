import { createFileRoute } from "@tanstack/react-router";
import { mapSubject } from "@tokuly/core/map";
import { type MapPanelId, mapPanel } from "@tokuly/core/navigation";
import { MapScreen } from "#/features/map/map-screen";

/**
 * `/map`: the live friend map. `?sos=<id>` opens it on the person in need,
 * `?friend=<user id>` on that friend (links from notifications and profiles; read by
 * `mapSubject`, as in the app); `?panel=ghost` opens that panel (the search, which finds ghost
 * mode by name).
 */
export const Route = createFileRoute("/_app/map")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { friend?: string; sos?: string; panel?: MapPanelId } => {
    const subject = mapSubject(search);
    const panel = mapPanel(search.panel);
    return { ...(subject ? { [subject.kind]: subject.id } : {}), ...(panel ? { panel } : {}) };
  },
  component: MapPage,
});

function MapPage() {
  const navigate = Route.useNavigate();
  const search = Route.useSearch();
  return (
    <MapScreen
      subject={mapSubject(search)}
      onSubjectTaken={() => void navigate({ search: ({ panel }) => ({ panel }), replace: true })}
      panel={search.panel}
    />
  );
}
