import { type MapSubject, mapSubject } from "@tokuly/core/map";
import { type MapPanelId, mapPanel } from "@tokuly/core/navigation";

/** What `/map` opens on: one subject (`?friend=<id>`) and one panel (`?panel=safety`). */
export type MapSearch = Partial<Record<MapSubject["kind"] | "name", string>> & {
  panel?: MapPanelId;
};

export function parseMapSearch(search: Record<string, unknown>): MapSearch {
  const subject = mapSubject(search);
  const panel = mapPanel(search.panel);
  return {
    ...(subject ? { [subject.kind]: subject.id } : {}),
    ...(subject?.name ? { name: subject.name } : {}),
    ...(panel ? { panel } : {}),
  };
}
