import { nextStep, ON_MAP, roomOnMap, type Slot, type Subjects } from "@tokuly/core/actions";
import { postKindOf, type Subject } from "@tokuly/core/engagement";
import type { SheetAction } from "#/components/action-sheet";
import { useLocations } from "#/features/map/locations-store";
import { useSlotActions } from "./action-tiles";
import { useEngagement } from "./data";

const NONE: Subject = { type: 0, id: "" };

/** Whether the viewer's map shows a post, and the way there: the web's `useOnMap`. `undefined` for one that is not on it. */
export function useOnMap(subject: Subject | undefined) {
  const kind = postKindOf(subject?.type);
  // A moment says where it was taken itself, on its own page.
  const asked = kind && kind !== "moment" ? subject : undefined;
  const { data } = useEngagement(asked ?? NONE);
  if (!kind || !asked || !data?.whereId) return undefined;
  return nextStep(ON_MAP, { post: { kind, id: data.subjectId, onMap: true } }, "app");
}

/** 「地図で見る」 for the menu of any subject: one entry, or none. */
export function useShowOnMap(subject: Subject | undefined): SheetAction[] {
  const slot = useOnMap(subject);
  return useSlotActions(slot ? [slot] : [], {});
}

/** 「地図で見る」 of a room or a call with these people in it (`roomOnMap`): dimmed while none of them is on the map. */
export function useRoomOnMap(room: Subjects["room"], people: readonly string[]): Slot[] {
  const onMap = useLocations(({ friends }) => people.some((id) => friends[id]?.position));
  return roomOnMap(room, onMap, "app");
}
