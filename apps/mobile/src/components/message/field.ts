import { type Completes, completed, inserted, type Typing, typingAt } from "@tokuly/core/message";
import { type ComponentRef, type RefObject, useEffect, useRef, useState } from "react";
import { Keyboard, type TextInput } from "react-native";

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
}

/**
 * The state of a composer's text field, as on the web. The room keeps it, so that it can start from a
 * draft, empty it once a message is there, or put a name into it.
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
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const [text, setText] = useState(initial);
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

  const at = Math.min(caret, text.length);
  const typing = touched ? typingAt(text, at, completes) : null;
  const replace = (next: { text: string; caret: number }) => {
    caretAfter.current = next.caret;
    setCaret(next.caret);
    setText(next.text);
    setTouched(true);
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
      onChange?.(next);
    },
    moved: setCaret,
    put: (next) => {
      setText(next);
      setCaret(next.length);
      setTouched(false);
    },
    replace,
    insert: (added) => replace(inserted(text, at, at, added)),
    complete: (picked) => {
      if (typing) replace(completed(text, typing.start, at, picked));
    },
    focus: () => {
      // Android puts the keyboard away without taking the focus: asked again, a field that has it does nothing.
      if (!Keyboard.isVisible()) input.current?.blur();
      input.current?.focus();
    },
  };
}
