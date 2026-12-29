import { loadNow } from "./load-module";

/**
 * Drafts as the web kept them up to 0.3.0-rc.11, in `localStorage`: a talk's in an entry of its own,
 * `tokuly.chat.draft.<account>.<conversation>`, the notes' in `tokuly.notes.drafts.<account>`. From rc.9 on
 * the first held what was typed in a secret talk too, in the clear and without saying so.
 */
export const TALKS = "tokuly.chat.draft.";
export const NOTES = "tokuly.notes.drafts.";

/**
 * Moves the old drafts of every account of this browser, whoever is signed in (`./drafts-take-over`, which
 * loads only where there are any); `undefined` when there are none. Where it does not load, the next start
 * tries again.
 */
export function takeOverDrafts(): Promise<void> | undefined {
  let names: string[];
  try {
    names = Object.keys(window.localStorage).filter(
      (name) => name.startsWith(TALKS) || name.startsWith(NOTES),
    );
  } catch {
    // Storage is blocked: there is nothing to take over.
    return undefined;
  }
  if (names.length === 0) return undefined;
  return loadNow(() => import("./drafts-take-over"))
    .then(({ takeOver }) => takeOver(names))
    .catch((error) => console.error("drafts: could not take over the old ones", error));
}
