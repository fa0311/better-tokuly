import { nextStep, ON_MAP } from "@tokuly/core/actions";
import { postKindOf, type Subject } from "@tokuly/core/engagement";
import type { MenuAction } from "#/components/ui/menu";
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
