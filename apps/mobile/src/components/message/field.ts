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
import { type RefObject, useEffect, useRef, useState } from "react";
import { Platform, type TextInputInstance } from "react-native";
import { typeOn } from "#/components/window-keyboard";
import { useDraft } from "#/features/session/drafts";

/** The text being written in one place, and where its caret is. */
export interface ComposerField {
  text: string;
  /** How often words that had been put away came back with a key and were cut from the field again (`TextInput`). */
  cuts: number;
  caret: number;
  input: RefObject<TextInputInstance | null>;
  /** The `@someone` or `#tag` being typed, for the room to look up what it offers (`suggestions`). */
  typing: Typing | null;
  typed(text: string): void;
  moved(caret: number): void;
  /** Replaces the text; the caret goes to its end. */
  put(text: string): void;
  /** The words as this was drawn with are sent: they leave the field, and what was typed since stays. */
  sent(): void;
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
  const input = useRef<TextInputInstance>(null);
  const first = () => (typeof initial === "string" ? initial : initial());
  const draft = useDraft(key, (saved) => {
    if (text === first()) show(lettersOf(saved));
  });
  const begin = () => draft.text || first();
  // What the field starts with is no draft.
  const keep = (next: string) => draft.save(next === first() ? "" : next);
  const [words, setWords] = useState(() => lettersOf(begin()));
  const text = textOf(words);
  const [caret, setCaret] = useState(text.length);
  // Text that is there already is not being typed: nothing is offered for it until it changes.
  const [touched, setTouched] = useState(false);
  /** The words and the caret by now: a key may have come since this was drawn. */
  const now = useRef({ words, caret });
  /**
   * The letters in the field, `gone` those of them that were to leave it, and what was put `ahead` of the rest, until
   * the field says it has what was put there (its caret goes to the end of that). Android does not take it when a key
   * it has not told of yet was typed before it came, and says nothing: that key then comes with the words from before
   * around it, a message that was sent among them. Once the field is emptied, or typed in again after it had lost
   * the focus, its caret is told in any case.
   * iOS does not say when it has taken them, so nothing is waited for there.
   */
  const awaited = useRef<{ field: Letter[]; gone: Set<Letter>; ahead: Letter[] } | null>(null);
  const [cuts, setCuts] = useState(0);
  const puts = (next: Letter[]) => {
    const { words, caret } = now.current;
    const waits =
      awaited.current !== null ||
      (Platform.OS === "android" &&
        words.length > 0 &&
        caret !== textOf(next).length &&
        input.current?.isFocused());
    if (waits) {
      const field = awaited.current?.field ?? words;
      const there = new Set(field);
      const stays = new Set(next.every((letter) => there.has(letter)) ? next : []);
      awaited.current = {
        field,
        gone: new Set(field.filter((letter) => !stays.has(letter))),
        ahead: stays.size > 0 ? [] : next,
      };
    }
    now.current = { words: next, caret: textOf(next).length };
  };
  /** What a key made of the field's words, without those that were to have left it. */
  const read = (inField: string): Letter[] => {
    const waits = awaited.current;
    if (!waits) return changed(now.current.words, inField).letters;
    const { letters, added, removed } = changed(waits.field, inField);
    // Words that are gone and were converted or shortened meanwhile are still those words.
    if (removed.length > 0 && removed.every((letter) => waits.gone.has(letter)))
      for (const letter of added) waits.gone.add(letter);
    waits.field = letters;
    setCuts((n) => n + 1);
    return [...waits.ahead, ...letters.filter((letter) => !waits.gone.has(letter))];
  };
  /** Where the caret belongs once text that was put in is in the field. */
  const caretAfter = useRef<number | null>(null);
  useEffect(() => {
    const at = caretAfter.current;
    if (at === null) return;
    caretAfter.current = null;
    input.current?.setSelection?.(at, at);
  }, [text]);

  const show = (next: Letter[]) => {
    puts(next);
    setWords(next);
    setCaret(textOf(next).length);
    setTouched(false);
  };
  // Another thing is written to in the same field: its own words are in it.
  const shown = useRef(key);
  useEffect(() => {
    if (shown.current === key) return;
    shown.current = key;
    if (key !== undefined) show(lettersOf(begin()));
  }, [key]);

  const at = Math.min(caret, text.length);
  const typing = touched ? typingAt(text, at, completes) : null;
  const replace = (next: { text: string; caret: number }) => {
    caretAfter.current = next.caret;
    const words = changed(now.current.words, next.text).letters;
    if (awaited.current) puts(words);
    now.current = { words, caret: next.caret };
    setCaret(next.caret);
    setWords(words);
    setTouched(true);
    keep(next.text);
    onChange?.(next.text);
  };
  const stand = (next: Letter[]) => {
    draft.save(textOf(next));
    // An answer that came late is about the words it was for, not about those in the field by now.
    if (shown.current === key) show(next);
  };
  return {
    text,
    cuts,
    caret: at,
    input,
    typing,
    typed: (inField) => {
      const next = read(inField);
      const text = textOf(next);
      now.current = { ...now.current, words: next };
      setWords(next);
      setTouched(true);
      keep(text);
      onChange?.(text);
    },
    moved: (next) => {
      const waits = awaited.current;
      if (next === textOf(now.current.words).length) awaited.current = null;
      // Emptied, and the next key came before the rest was put there.
      else if (waits && next === 0)
        awaited.current = { field: [], gone: new Set(), ahead: now.current.words };
      now.current.caret = next;
      setCaret(next);
    },
    put: (next) => stand(lettersOf(next)),
    sent: () => {
      const went = new Set(words);
      stand(shown.current === key ? now.current.words.filter((one) => !went.has(one)) : []);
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
