import { ACTIONS, nextStep, STEP_SHOWN_MS, type Steps, type Things } from "@tokuly/core/actions";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { namespacesOf } from "#/lib/i18n";
import { useTranslation } from "#/lib/use-translation";
import type { ActionRuns } from "./action-tiles";
import { useOpenPath } from "./open-path";

/** What `toast.success` takes beside the words. */
interface NextStep {
  action: { label: string; onClick(): void };
  duration: number;
}

/**
 * The one next step of something just done (`AFTER` of `@tokuly/core/actions`), as the button of
 * the toast that says it is done:
 *
 *   const next = useNextStep(AFTER.friendAccepted);
 *   toast.success(t("toast.accepted"), next({ friend: user }));
 *
 * `runs` are the steps that are no address; of a choice (the ways to share) it is the first. `own`
 * are those that need the thing itself. Nothing when none can be taken.
 */
export function useNextStep(
  steps: Steps,
  runs: ActionRuns = {},
): (things: Things, own?: ActionRuns) => NextStep | undefined {
  const { t } = useTranslation(namespacesOf(steps.map(({ action }) => ACTIONS[action].label)));
  const openPath = useOpenPath();
  return (things, own) => {
    const slot = nextStep(steps, things, "web");
    const way = slot && { ...runs, ...own }[slot.id];
    const run = Array.isArray(way) ? way[0]?.onSelect : way;
    if (!slot || !(slot.path || run)) return undefined;
    return {
      duration: STEP_SHOWN_MS,
      action: {
        label: t(slot.label),
        onClick: () => (slot.path ? openPath(slot.path) : run?.()),
      },
    };
  };
}

/** What was made a moment ago, for the page it opens. */
const made = new Set<string>();

/** Called by the form as it leads to the new thing's page, which says so (`useJustMade`). */
export const noteMade = (id: string): void => void made.add(id);

/** On the page of a thing: says once that it was just made, with its next step. */
export function useJustMade(
  id: string,
  message: string,
  next: () => ReturnType<ReturnType<typeof useNextStep>>,
): void {
  const latest = useRef({ message, next });
  latest.current = { message, next };
  useEffect(() => {
    const step = latest.current.next();
    // Its name may still be on its way: said once it is there.
    if (step?.action.label === "") return;
    if (made.delete(id)) toast.success(latest.current.message, step);
  });
}
