import { type Completes, completed, inserted, type Typing, typingAt } from "@tokuly/core/message";
import { type RefObject, useLayoutEffect, useRef, useState } from "react";

/** The text being written in one place, and where its caret is. */
export interface ComposerField {
  text: string;
  caret: number;
  input: RefObject<HTMLTextAreaElement | null>;
  /** The `@someone` or `#tag` being typed, for the room to look up what it offers (`suggestions`). */
  typing: Typing | null;
  /** What the person typed, and where the caret went. */
  typed(text: string, caret: number): void;
  moved(caret: number): void;
  /** Replaces the text; the caret goes to its end, or where it is told. */
  put(text: string, caret?: number): void;
  /** Replaces the text while it is being written: the caret goes on where it is told. */
  replace(next: { text: string; caret: number }): void;
  /** Puts an emoji where the selection is. */
  insert(added: string): void;
  /** Puts what was picked from the list in place of what was being typed. */
  complete(picked: string): void;
  /** Closes the list until something else is typed. */
  dismiss(): void;
  focus(): void;
}

/**
 * The state of a composer's text field. The room keeps it, so that it can start from a draft, empty it
 * once a message is there, or put a name into it.
 */
export function useComposerField({
  initial = "",
  completes = {},
  onChange,
}: {
  initial?: string | (() => string);
  /** What is completed while it is typed. */
  completes?: Completes;
  /** Every change of the text, the ones of `replace`, `insert` and `complete` too; not those of `put`. */
  onChange?(text: string): void;
} = {}): ComposerField {
  const input = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState(initial);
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

  const change = (next: string, at: number) => {
    setText(next);
    setCaret(at);
    setDismissed(false);
    onChange?.(next);
  };
  const place = (next: { text: string; caret: number }) => {
    caretAfter.current = next.caret;
    change(next.text, next.caret);
  };
  const typing = dismissed ? null : typingAt(text, Math.min(caret, text.length), completes);

  return {
    text,
    caret,
    input,
    typing,
    typed: change,
    moved: setCaret,
    put: (next, at = next.length) => {
      setText(next);
      setCaret(at);
      setDismissed(true);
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
    focus: () => requestAnimationFrame(() => input.current?.focus({ preventScroll: true })),
  };
}
