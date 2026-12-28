import { type Answers, type Values, wordsOf } from "@tokuly/core/answers";
import { Text } from "react-native";
import { toast } from "#/components/toast";
import i18n from "#/lib/i18n";

const SHOW = { done: toast.success, told: toast, warned: toast.warning, failed: toast.error };

export interface SayOptions {
  /** What the button of an answer with a `step` does; without it there is no button. */
  step?: () => void;
  /** Said again under the same one, it takes the place of the one on screen. */
  id?: string;
  /** False: there is nothing to say on the second line this time. */
  detail?: boolean;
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
  { step, id, detail }: SayOptions = {},
): void {
  const words = wordsOf(i18n, table, key, values, detail);
  SHOW[words.tone](words.text, {
    ...(id !== undefined && { id }),
    ...(words.detail && { description: words.detail }),
    ...(words.icon && { icon: <Text className="text-xl">{words.icon}</Text> }),
    ...(words.staysMs && { duration: words.staysMs }),
    ...(step && words.step && { action: { label: words.step, onClick: step } }),
  });
}
