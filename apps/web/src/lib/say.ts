import { type Answers, namespacesOf, type Values, type Words, wordsOf } from "@tokuly/core/answers";
import { toast } from "sonner";
import { pressAsLink } from "#/lib/followed-link";
import i18n from "#/lib/i18n";

const SHOW = { done: toast.success, told: toast, warned: toast.warning, failed: toast.error };

export interface SayOptions {
  /** What the button of an answer with a `step` does; without it there is no button. */
  step?: () => void;
  /** Said again under the same one, it takes the place of the one on screen; of one that leaves it is a new one. */
  id?: string;
  /** False: there is nothing to say on the second line this time; what it is filled with; or what it says, ready. */
  detail?: boolean | Values | string;
  /** Its next step, where that is worked out from what was made (`useNextStep`), and how long it stays then. */
  action?: { label: string; onClick: () => void };
  duration?: number;
}

/**
 * Says what was done, or what happened, in a toast: a line of an area's table
 * (`@tokuly/core/<area>/answers`), in the words both apps have for it. What went wrong is
 * `toast.error(errorMessage(error))`.
 */
export function say<Key extends string>(
  table: Answers<Key>,
  key: Key,
  values: Values = {},
  { step, id, detail, action, duration }: SayOptions = {},
): void {
  const speak = () =>
    tell(wordsOf(i18n, table, key, values, detail), { step, id, action, duration });
  // The page it is said from may have shown nothing of that area yet.
  const missing = namespacesOf(table, key).filter((name) => !i18n.hasLoadedNamespace(name));
  if (missing.length === 0) speak();
  else void i18n.loadNamespaces(missing).then(speak);
}

/** Says what core has put into words already (what happened to somebody on the map). */
export function tell(
  words: Words,
  { step, id, action, duration }: Omit<SayOptions, "detail"> = {},
): void {
  const pressed = action ?? (step && words.step ? { label: words.step, onClick: step } : undefined);
  const button = pressed && {
    label: pressed.label,
    onClick: () => pressAsLink(pressed.onClick),
  };
  // Under an `id` the button of what it replaces would stay: it is named even when there is none.
  SHOW[words.tone](words.text, {
    ...(id !== undefined && { id }),
    ...(words.detail && { description: words.detail }),
    ...(words.icon && { icon: words.icon }),
    ...(words.staysMs && { duration: words.staysMs }),
    ...(duration && { duration }),
    ...(button || id !== undefined ? { action: button } : {}),
  });
}

/** Says why something cannot be pressed now: the reason core gives, which its button carries too. */
export const explain = (reason: string): void => void toast(reason);
