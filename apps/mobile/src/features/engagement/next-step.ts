import { type ActionId, nextStep, type Steps, type Subjects } from "@tokuly/core/actions";
import { type Href, router } from "expo-router";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "#/components/toast";
import { hrefOf } from "#/features/navigation/destinations";

/**
 * The one next step of something just done (`AFTER` of `@tokuly/core/actions`), as the button of
 * the toast that says it is done, as on the web. `runs` are the steps that are no address.
 * Nothing when none can be taken.
 */
export function useNextStep(
  steps: Steps,
  runs: Partial<Record<ActionId, () => void>> = {},
): (things: Partial<Subjects>) => { action: { label: string; onClick(): void } } | undefined {
  const { t } = useTranslation();
  return (things) => {
    const slot = nextStep(steps, things, "app");
    const run = slot && runs[slot.id];
    if (!slot || !(slot.path || run)) return undefined;
    return {
      action: {
        label: t(slot.label),
        onClick: () => (slot.path ? router.push(hrefOf(slot.path) as Href) : run?.()),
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
