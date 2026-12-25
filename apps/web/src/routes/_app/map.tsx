import { createFileRoute } from "@tanstack/react-router";
import { type MapSubject, mapSubject } from "@tokuly/core/map";
import { type MapPanelId, mapPanel } from "@tokuly/core/navigation";
import { MapScreen } from "#/features/map/map-screen";

/**
 * `/map`: the live friend map. A link from a notification or a profile names what it opens
 * on: `?sos=<id>`, `?gathering=<id>`, `?place=<id>`, `?friend=<user id>`, `?meet=<user id>`,
 * `?reel=<user id>`, `?at=<lat>,<lng>` (read by `mapSubject`, as in the app). `?panel=ghost`, `?panel=replay` and
 * `?panel=meet` open that panel, a day's replay or the picking of who meets halfway (the search, which finds both by name).
 */
export const Route = createFileRoute("/_app/map")({
  validateSearch: (
    search: Record<string, unknown>,
  ): Partial<Record<MapSubject["kind"], string>> & { panel?: MapPanelId } => {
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
      onSubjectTaken={() => navigate({ search: ({ panel }) => ({ panel }), replace: true })}
      panel={search.panel}
    />
  );
}
