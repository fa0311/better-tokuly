import { useSyncExternalStore } from "react";
import { useMe } from "#/stores/session";
import { dropDraft, loadDraft, onDraftsChange, saveDraft } from "./drafts";

export interface DraftOf {
  /** Whether what is typed is kept: not without an account, nor where there is no `key`. */
  kept: boolean;
  /** The words kept as they are now, empty when there are none; a field starts from them. */
  text: string;
  /** Takes the draft away if it still says `text`, whoever shows it by now. */
  drop(text: string): void;
  /** Keeps `text`; nothing but spaces takes the draft away. */
  save(text: string): void;
}

/**
 * What is kept, read as a component draws and followed from then on. The React Compiler reads a plain
 * call once and keeps the answer, so it would show what was kept long ago (`lint/no-draft-in-render.grit`).
 */
export const useKept = (read: () => string): string =>
  useSyncExternalStore(onDraftsChange, read, read);

/** The draft of a field that writes to, or answers, what `key` names (`draftKey` of `@tokuly/core/drafts`). */
export function useDraft(key: string | undefined): DraftOf {
  const userId = useMe()?.user?.id;
  return {
    kept: key !== undefined && userId !== undefined,
    text: useKept(() => (key === undefined ? "" : loadDraft(userId, key))),
    drop: (text) => key !== undefined && dropDraft(userId, key, text),
    save: (text) => key !== undefined && saveDraft(userId, key, text),
  };
}

/** The same for the fields of a form that has as many as its thing asks. */
export function useDrafts(keys: readonly string[]): DraftOf[] {
  const userId = useMe()?.user?.id;
  const texts: string[] = JSON.parse(
    useKept(() => JSON.stringify(keys.map((key) => loadDraft(userId, key)))),
  );
  return keys.map((key, index) => ({
    kept: userId !== undefined,
    text: texts[index] ?? "",
    drop: (text) => dropDraft(userId, key, text),
    save: (text) => saveDraft(userId, key, text),
  }));
}
