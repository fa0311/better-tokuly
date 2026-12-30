import { type Completes, completed, inserted, type Typing, typingAt } from "@tokuly/core/message";
import { type ComponentRef, type RefObject, useEffect, useRef, useState } from "react";
import type { TextInput } from "react-native";
import { typeOn } from "#/components/window-keyboard";
import { useDraft } from "#/features/session/drafts";

/** The text being written in one place, and where its caret is. */
export interface ComposerField {
  text: string;
  caret: number;
  input: RefObject<ComponentRef<typeof TextInput> | null>;
  /** The `@someone` or `#tag` being typed, for the room to look up what it offers (`suggestions`). */
  typing: Typing | null;
  typed(text: string): void;
  moved(caret: number): void;
  /** Replaces the text; the caret goes to its end. */
  put(text: string): void;
  /** Replaces the text while it is being written: the caret goes on where it is told. */
  replace(next: { text: string; caret: number }): void;
  /** Puts an emoji where the caret is. */
  insert(added: string): void;
  /** Puts what was picked from the list in place of what was being typed. */
  complete(picked: string): void;
  focus(): void;
  /** What is typed is kept as a draft: a sheet closes over it without asking. */
  kept: boolean;
}

/**
 * The state of a composer's text field, as on the web. The room keeps it, so that it can start from a
 * draft, empty it once a message is there, or put a name into it. With `draft` what is typed is kept, and
 * is back when the same thing is written to again.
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
  /** What is written to or answered (`draftKey` of `@tokuly/core/drafts`): its words are kept until `put("")`. */
  draft?: string;
  /** The room keeps the words itself. */
  kept?: boolean;
  /** Every change of the text, the ones of `replace`, `insert` and `complete` too; not those of `put`. */
  onChange?(text: string): void;
} = {}): ComposerField {
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const first = () => (typeof initial === "string" ? initial : initial());
  const draft = useDraft(key, (words) => {
    if (text === first()) show(words);
  });
  const begin = () => draft.text || first();
  // What the field starts with is no draft.
  const keep = (next: string) => draft.save(next === first() ? "" : next);
  const [text, setText] = useState(begin);
  const [caret, setCaret] = useState(text.length);
  // Text that is there already is not being typed: nothing is offered for it until it changes.
  const [touched, setTouched] = useState(false);
  /** Where the caret belongs once text that was put in is in the field. */
  const caretAfter = useRef<number | null>(null);
  useEffect(() => {
    const at = caretAfter.current;
    if (at === null) return;
    caretAfter.current = null;
    input.current?.setSelection?.(at, at);
  }, [text]);

  const show = (next: string) => {
    setText(next);
    setCaret(next.length);
    setTouched(false);
  };
  // Another thing is written to in the same field: its own words are in it.
  const shown = useRef(key);
  useEffect(() => {
    if (shown.current === key) return;
    shown.current = key;
    if (key !== undefined) show(begin());
  }, [key]);

  const at = Math.min(caret, text.length);
  const typing = touched ? typingAt(text, at, completes) : null;
  const replace = (next: { text: string; caret: number }) => {
    caretAfter.current = next.caret;
    setCaret(next.caret);
    setText(next.text);
    setTouched(true);
    keep(next.text);
    onChange?.(next.text);
  };
  return {
    text,
    caret: at,
    input,
    typing,
    typed: (next) => {
      setText(next);
      setTouched(true);
      keep(next);
      onChange?.(next);
    },
    moved: setCaret,
    put: (next) => {
      draft.save(next);
      // An answer that came late is about the words it was for, not about those in the field by now.
      if (shown.current === key) show(next);
    },
    replace,
    insert: (added) => replace(inserted(text, at, at, added)),
    complete: (picked) => {
      if (typing) replace(completed(text, typing.start, at, picked));
    },
    kept: kept || draft.kept,
    // Often as the sheet it was asked for in closes: until that is gone Android shows no keyboard for the page.
    focus: () => {
      if (input.current) typeOn(input.current);
    },
  };
}
