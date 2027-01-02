import {
  type Completes,
  changed,
  completed,
  inserted,
  type Letter,
  lettersOf,
  type Typing,
  textOf,
  typingAt,
} from "@tokuly/core/message";
import { type RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useDraft } from "#/lib/use-draft";

/** The text being written in one place, and where its caret is. */
export interface ComposerField {
  text: string;
  caret: number;
  input: RefObject<HTMLTextAreaElement | null>;
  /** The `@someone`, `#tag` or `/command` being typed, for the room to look up what it offers (`suggestions`). */
  typing: Typing | null;
  /** What the person typed, and where the caret went. */
  typed(text: string, caret: number): void;
  moved(caret: number): void;
  /** Replaces the text; the caret goes to its end, or where it is told. */
  put(text: string, caret?: number): void;
  /**
   * The words as this was drawn with are sent: they leave the field, and what was typed since stays. So it is
   * called by what sent them, not by a callback that a later drawing replaces (`onSuccess` of a mutation).
   */
  sent(): void;
  /**
   * The words as this was drawn with are what the thing that is changed says now. True when nothing was typed
   * since: its form closes. Otherwise all of them stay, those typed since too, as a further change of it. False too
   * when the field is about something else by now: nothing of that closes.
   */
  saved(): boolean;
  /** Replaces the text while it is being written: the caret goes on where it is told. */
  replace(next: { text: string; caret: number }): void;
  /** Puts an emoji where the selection is. */
  insert(added: string): void;
  /** Puts what was picked from the list in place of what was being typed. */
  complete(picked: string): void;
  /** Closes the list until something else is typed. */
  dismiss(): void;
  focus(): void;
  /** What is typed is kept as a draft: whatever closes over it does not ask. */
  kept: boolean;
}

/**
 * The state of a composer's text field. The room keeps it, so that it can start from a draft, empty it
 * once a message is there, or put a name into it. With `draft` what is typed is kept, and is back when the
 * same thing is written to again.
 */
export function useComposerField({
  initial = "",
  completes = {},
  draft: key,
  kept = false,
  onChange,
}: {
  initial?: string | (() => string);
  /** What is completed while it is typed. */
  completes?: Completes;
  /** What is written to or answered (`draftKey` of `@tokuly/core/drafts`): its words are kept until they are `sent`, or `put("")`. */
  draft?: string;
  /** The room keeps the words itself. */
  kept?: boolean;
  /** Every change of the text, the ones of `replace`, `insert` and `complete` too; not those of `put` and `sent`. */
  onChange?(text: string): void;
} = {}): ComposerField {
  const input = useRef<HTMLTextAreaElement>(null);
  const draft = useDraft(key);
  const first = () => (typeof initial === "string" ? initial : initial());
  const begin = () => draft.text || first();
  // What the field starts with is no draft.
  const keep = (next: string) => draft.save(next === first() ? "" : next);
  const [words, setWords] = useState(() => lettersOf(begin()));
  const text = textOf(words);
  /** The words by now: a key may have come since this was drawn. */
  const now = useRef(words);
  const [caret, setCaret] = useState(text.length);
  // Text that is there already is not being typed: nothing is offered for it until it changes.
  const [dismissed, setDismissed] = useState(true);
  /** Where the caret belongs once text that was put in is in the field. */
  const caretAfter = useRef<number | null>(null);

  // Before the next key: any later, and it would land in the wrong place.
  useLayoutEffect(() => {
    const at = caretAfter.current;
    if (at === null) return;
    caretAfter.current = null;
    input.current?.focus({ preventScroll: true });
    input.current?.setSelectionRange(at, at);
  }, [text, caret]);

  const write = (next: Letter[]) => {
    now.current = next;
    setWords(next);
  };
  const show = (next: Letter[], at = textOf(next).length) => {
    write(next);
    setCaret(at);
    setDismissed(true);
  };
  // Another thing is written to in the same field: its own words are in it.
  const shown = useRef(key);
  useEffect(() => {
    if (shown.current === key) return;
    shown.current = key;
    if (key !== undefined) show(lettersOf(begin()));
  }, [key]);

  const change = (next: string, at: number) => {
    write(changed(now.current, next).letters);
    setCaret(at);
    setDismissed(false);
    keep(next);
    onChange?.(next);
  };
  const place = (next: { text: string; caret: number }) => {
    caretAfter.current = next.caret;
    change(next.text, next.caret);
  };
  const stand = (next: Letter[], at?: number) => {
    draft.save(textOf(next));
    // An answer that came late is about the words it was for, not about those in the field by now.
    if (shown.current === key) show(next, at);
  };
  const typing = dismissed ? null : typingAt(text, Math.min(caret, text.length), completes);

  return {
    text,
    caret,
    input,
    typing,
    typed: change,
    moved: setCaret,
    put: (next, at) => stand(lettersOf(next), at),
    sent: () => {
      const went = new Set(words);
      const left = (letters: Letter[]) => letters.filter((letter) => !went.has(letter));
      const rest = shown.current === key ? left(now.current) : [];
      if (rest.length === 0) return stand(rest);
      const field = input.current;
      const before = lettersOf(textOf(now.current).slice(0, field?.selectionStart)).length;
      const at = textOf(left(now.current.slice(0, before))).length;
      if (field && field === document.activeElement) caretAfter.current = at;
      stand(rest, at);
    },
    saved: () => {
      if (shown.current !== key) {
        draft.drop(text);
        return false;
      }
      const by = textOf(now.current);
      const all = by.trim() === text.trim();
      draft.save(all ? "" : by);
      return all;
    },
    replace: place,
    insert: (added) => {
      const { selectionStart = text.length, selectionEnd = text.length } = input.current ?? {};
      place(inserted(text, selectionStart, selectionEnd, added));
    },
    complete: (picked) => {
      if (typing) place(completed(text, typing.start, caret, picked));
    },
    dismiss: () => setDismissed(true),
    kept: kept || draft.kept,
    focus: () => requestAnimationFrame(() => input.current?.focus({ preventScroll: true })),
  };
}
