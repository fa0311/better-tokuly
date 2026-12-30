import { useMe } from "#/stores/session";
import { loadDraft, saveDraft } from "./drafts";

export interface DraftOf {
  /** Whether what is typed is kept: not without an account, nor where there is no `key`. */
  kept: boolean;
  /** The words kept, empty when there are none. */
  load(): string;
  /** Keeps `text`; nothing but spaces takes the draft away. */
  save(text: string): void;
}

/** The draft of a field that writes to, or answers, what `key` names (`draftKey` of `@tokuly/core/drafts`). */
export const useDraft = (key: string | undefined): DraftOf => draftOf(useMe()?.user?.id, key);

/** The same for the fields of a form that has as many as its thing asks. */
export function draftOf(userId: string | undefined, key: string | undefined): DraftOf {
  return {
    kept: key !== undefined && userId !== undefined,
    load: () => (key === undefined ? "" : loadDraft(userId, key)),
    save: (text) => key !== undefined && saveDraft(userId, key, text),
  };
}
