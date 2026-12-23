// biome-ignore lint/style/noRestrictedImports: the one place that wraps it.
import { useTranslation as useStrings } from "react-i18next";
import { useHoldForWords } from "./hold";
import { useHydrating } from "./use-hydrating";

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
 * they are (`ShowTogether`), since text that comes in later moves everything under it.
 */
export const useTranslation: typeof useStrings = (namespace, options) => {
  const strings = useStrings(namespace, { useSuspense: useHydrating(), ...options });
  useHoldForWords(!strings.ready);
  return strings;
};
