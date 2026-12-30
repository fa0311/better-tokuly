// biome-ignore lint/style/noRestrictedImports: the one place that wraps it.
import { useTranslation as useStrings } from "react-i18next";
import { useHydrating } from "./use-hydrating";
import { useMissingWords } from "./words";

/**
 * react-i18next's `useTranslation`, suspending for a namespace that has not
 * loaded only while its component hydrates.
 *
 * Hydrating, a component must say what the server said, so it waits for its
 * strings. Anything rendered after that shows nothing for the moment a
 * namespace takes and renders again when it arrives:
 * suspending then would hide the whole screen under the nearest boundary,
 * and take the focus from whatever was being typed into (a comment box that
 * opened its stamp button on focus lost what was typed next).
 *
 * The page as a whole does wait: one that opens before its words are there stays out of sight until
 * they are (`WithWords`), since text that comes in later moves everything under it.
 *
 * `i18n` is another object whenever `t` is another function: as words it shows nothing for arrive, of this namespace
 * or of another (`lateWords`), and as the language changes. The React Compiler keeps what a helper made of it
 * (`compactAge(i18n, at)`) for as long as its arguments are the same, and would keep the empty text.
 * An effect depends on neither (`lint/`).
 */
export const useTranslation: typeof useStrings = (namespace, options) => {
  const strings = useStrings(namespace, { useSuspense: useHydrating(), ...options });
  useMissingWords(!strings.ready);
  return following(strings);
};

/** What each `t` was handed out with. */
const handed = new WeakMap<object, unknown>();

function following<Strings extends { t: object; i18n: object; ready: boolean }>(
  strings: Strings,
): Strings {
  const { t, ready } = strings;
  const known = handed.get(t);
  if (known) return known as Strings;
  const i18n: object = Object.create(strings.i18n);
  const made = Object.assign([t, i18n, ready], { t, i18n, ready });
  handed.set(t, made);
  return made as unknown as Strings;
}
