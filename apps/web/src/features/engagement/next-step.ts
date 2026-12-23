import { ACTIONS, type ActionId, nextStep, type Steps, type Subjects } from "@tokuly/core/actions";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { namespacesOf } from "#/lib/i18n";
import { useTranslation } from "#/lib/use-translation";
import { useOpenPath } from "./open-path";

/**
 * The one next step of something just done (`AFTER` of `@tokuly/core/actions`), as the button of
 * the toast that says it is done:
 *
 *   const next = useNextStep(AFTER.friendAccepted);
 *   toast.success(t("toast.accepted"), next({ friend: user }));
 *
 * `runs` are the steps that are no address. Nothing when none can be taken.
 */
export function useNextStep(
  steps: Steps,
  runs: Partial<Record<ActionId, () => void>> = {},
): (things: Partial<Subjects>) => { action: { label: string; onClick(): void } } | undefined {
  const { t } = useTranslation(namespacesOf(steps.map(({ action }) => ACTIONS[action].label)));
  const openPath = useOpenPath();
  return (things) => {
    const slot = nextStep(steps, things, "web");
    const run = slot && runs[slot.id];
    if (!slot || !(slot.path || run)) return undefined;
    return {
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
    if (made.delete(id)) toast.success(latest.current.message, latest.current.next());
  }, [id]);
}
