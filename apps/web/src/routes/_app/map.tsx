import { createFileRoute } from "@tanstack/react-router";
import { mapSubject } from "@tokuly/core/map";
import { MapScreen } from "#/features/map/map-screen";
import { parseMapSearch } from "#/features/map/map-search";

/**
 * `/map`: the live friend map. A link from a notification or a profile names what it opens
 * on: `?sos=<id>`, `?gathering=<id>`, `?place=<id>`, `?friend=<user id>`, `?meet=<user id>`,
 * `?reel=<user id>`, `?plan=<id>`, `?at=<lat>,<lng>&name=<what a search called it>` (read by `mapSubject`, as in the app). `?panel=ghost`,
 * `?panel=replay` (of today, or `&day=<YYYY-MM-DD>`) and `?panel=meet` open that panel, a day's replay or the picking of who
 * meets halfway (the search, which finds both by name). `?footprints=me`, `all` or a user ID has
 * あしあと on for as long as the address says so.
 */
export const Route = createFileRoute("/_app/map")({
  validateSearch: parseMapSearch,
  component: MapPage,
});

function MapPage() {
  const navigate = Route.useNavigate();
  const search = Route.useSearch();
  return (
    <MapScreen
      subject={mapSubject(search)}
      onSubjectTaken={() =>
        navigate({
          search: ({ panel, day, footprints }) => ({ panel, day, footprints }),
          replace: true,
        })
      }
      panel={search.panel}
      day={search.day}
    />
  );
}
