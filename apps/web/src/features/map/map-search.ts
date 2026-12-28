import {
  type FootprintsOf,
  footprintsOf,
  type MapSubject,
  mapSubject,
  replayDayOf,
} from "@tokuly/core/map";
import { type MapPanelId, mapPanel } from "@tokuly/core/navigation";

/**
 * What `/map` opens on: one subject (`?friend=<id>`) and one panel (`?panel=safety`), of the replay
 * with its day; and whose あしあと it has on for as long as the address says so (`?footprints=me`).
 */
export type MapSearch = Partial<Record<MapSubject["kind"] | "name", string>> & {
  panel?: MapPanelId | undefined;
  day?: string;
  footprints?: FootprintsOf;
};

export function parseMapSearch(search: Record<string, unknown>): MapSearch {
  const subject = mapSubject(search);
  const panel = mapPanel(search.panel);
  const day = panel === "replay" ? replayDayOf(search) : undefined;
  const footprints = footprintsOf(search);
  return {
    ...(subject ? { [subject.kind]: subject.id } : {}),
    ...(subject?.name ? { name: subject.name } : {}),
    // Named also when it is no panel: the router keeps what the address said of it otherwise.
    ...("panel" in search ? { panel } : {}),
    ...(day ? { day } : {}),
    ...(footprints ? { footprints } : {}),
  };
}
