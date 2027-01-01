import { nextStep, ON_MAP, roomOnMap, type Slot, type Subjects } from "@tokuly/core/actions";
import { postKindOf, type Subject } from "@tokuly/core/engagement";
import type { MenuAction } from "#/components/ui/menu";
import { useFriendPositions } from "#/features/map/data";
import { useLocations } from "#/stores/locations";
import { useSlotMenu } from "./action-tiles";
import { useEngagement } from "./api";

/** Where a post leads on the viewer's map, or `undefined` for one that is not on it (or no post). */
export function useOnMap(subject: Subject | undefined) {
  const kind = postKindOf(subject?.type);
  // A moment says where it was taken itself, on its own page.
  const { data } = useEngagement(kind && kind !== "moment" ? subject : undefined);
  if (!kind || !data?.whereId) return undefined;
  return nextStep(ON_MAP, { post: { kind, id: data.subjectId, onMap: true } }, "web");
}

/** 「地図で見る」 for the menu of any subject: one entry, or none. */
export function useShowOnMap(subject: Subject | undefined): MenuAction[] {
  const slot = useOnMap(subject);
  return useSlotMenu(slot ? [slot] : [], {});
}

/** 「地図で見る」 of a room or a call with these people in it (`roomOnMap`): dimmed while none of them is on the map. */
export function useRoomOnMap(room: Subjects["room"], people: readonly string[]): Slot[] {
  useFriendPositions(people.length > 0);
  const onMap = useLocations(({ friends }) => people.some((id) => friends[id]?.position));
  return roomOnMap(room, onMap, "web");
}
