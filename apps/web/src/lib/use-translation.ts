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
 * namespace takes and renders again when it arrives (`bindI18n: "loaded"`):
 * suspending then would hide the whole screen under the nearest boundary,
 * and take the focus from whatever was being typed into (a comment box that
 * opened its stamp button on focus lost what was typed next).
 *
 * The page as a whole does wait: one that opens before its words are there stays out of sight until
 * they are (`WithWords`), since text that comes in later moves everything under it.
 *
 * Until the strings are there `i18n` is another object than afterwards, as `t` is another function:
 * the React Compiler keeps what a helper made of it (`vlogHourLabel(i18n, …)`) for as long as its
 * arguments are the same, and would keep the empty text.
 */
export const useTranslation: typeof useStrings = (namespace, options) => {
  const strings = useStrings(namespace, { useSuspense: useHydrating(), ...options });
  useMissingWords(!strings.ready);
  if (strings.ready) return strings;
  const { t, ready } = strings;
  const i18n: typeof strings.i18n = Object.create(strings.i18n);
  return Object.assign([t, i18n, ready], { t, i18n, ready }) as unknown as typeof strings;
};
