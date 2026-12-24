import { nextStep, STEP_SHOWN_MS, type Steps, type Things } from "@tokuly/core/actions";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "#/components/toast";
import { hrefOf } from "#/features/navigation/destinations";
import { openHref } from "#/features/navigation/tabs-under";
import type { ActionRuns } from "./action-tiles";

/** What `toast.success` takes beside the words. */
interface NextStep {
  id: string;
  action: { label: string; onClick(): void };
  duration: number;
}

let said = 0;

/**
 * The one next step of something just done (`AFTER` of `@tokuly/core/actions`), as the button of
 * the toast that says it is done, as on the web. `runs` are the steps that are no address;
 * of a choice it is the first; `own` are those that need the thing itself.
 * Nothing when none can be taken. The toast goes as its step is taken, as the web's do by themselves:
 * it would lie on the page or the sheet that opens.
 */
export function useNextStep(
  steps: Steps,
  runs: ActionRuns = {},
): (things: Things, own?: ActionRuns) => NextStep | undefined {
  const { t } = useTranslation();
  return (things, own) => {
    const slot = nextStep(steps, things, "app");
    const way = slot && { ...runs, ...own }[slot.id];
    const run = Array.isArray(way) ? way[0]?.onPress : way;
    if (!slot || !(slot.path || run)) return undefined;
    const id = `next-step-${++said}`;
    return {
      id,
      duration: STEP_SHOWN_MS,
      action: {
        label: t(slot.label),
        onClick: () => {
          toast.dismiss(id);
          if (slot.path) openHref(hrefOf(slot.path));
          else run?.();
        },
      },
    };
  };
}

/** What was made a moment ago, for the screen it opens. */
const made = new Set<string>();

/** Called by the form as it leads to the new thing's screen, which says so (`useJustMade`). */
export const noteMade = (id: string): void => void made.add(id);

/** On the screen of a thing: says once that it was just made, with its next step. */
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
