import type { PlanDraft } from "@tokuly/core/plans";
import { create } from "zustand";

/**
 * A plan started from a friend's ひま: its day and place, with parts an address cannot carry.
 * The new-plan screen takes it once and empties it; who is invited is in the address.
 */
const useDraft = create<{ draft: PlanDraft | null }>(() => ({ draft: null }));

export function setPlanDraft(draft: PlanDraft): void {
  useDraft.setState({ draft });
}

export function takePlanDraft(): PlanDraft | null {
  const { draft } = useDraft.getState();
  if (draft) useDraft.setState({ draft: null });
  return draft;
}
