import { type MapSubject, mapSubject, replayDayOf } from "@tokuly/core/map";
import { type MapPanelId, mapPanel } from "@tokuly/core/navigation";

/** What `/map` opens on: one subject (`?friend=<id>`) and one panel (`?panel=safety`), of the replay with its day. */
export type MapSearch = Partial<Record<MapSubject["kind"] | "name", string>> & {
  panel?: MapPanelId;
  day?: string;
};

export function parseMapSearch(search: Record<string, unknown>): MapSearch {
  const subject = mapSubject(search);
  const panel = mapPanel(search.panel);
  const day = panel === "replay" ? replayDayOf(search) : undefined;
  return {
    ...(subject ? { [subject.kind]: subject.id } : {}),
    ...(subject?.name ? { name: subject.name } : {}),
    ...(panel ? { panel } : {}),
    ...(day ? { day } : {}),
  };
}
