import { createFileRoute } from "@tanstack/react-router";
import { type MapPanelId, mapPanel } from "@tokuly/core/navigation";
import { MapScreen } from "#/features/map/map-screen";

/**
 * `/map`: the live friend map. `?friend=<user id>` opens that friend's sheet
 * and flies to their pin (links from notifications and profiles);
 * `?panel=ghost` opens that panel (the search, which finds ghost mode by name).
 */
export const Route = createFileRoute("/_app/map")({
  validateSearch: (search: Record<string, unknown>): { friend?: string; panel?: MapPanelId } => {
    const panel = mapPanel(search.panel);
    return {
      ...(typeof search.friend === "string" && search.friend ? { friend: search.friend } : {}),
      ...(panel ? { panel } : {}),
    };
  },
  component: MapPage,
});

function MapPage() {
  const { friend, panel } = Route.useSearch();
  return <MapScreen focusUserId={friend} panel={panel} />;
}
