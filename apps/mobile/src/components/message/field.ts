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
  /** The `@someone`, `#tag` or `/command` being typed, for the room to look up what it offers (`suggestions`). */
  typing: Typing | null;
  typed(text: string): void;
  moved(caret: number): void;
  /** Replaces the text; the caret goes to its end. */
  put(text: string): void;
  /** The words as this was drawn with are sent: they leave the field, and what was typed since stays. */
  sent(): void;
  /**
   * The words as this was drawn with are what the thing that is changed says now. True when nothing was typed
   * since: its form closes. Otherwise all of them stay, those typed since too, as a further change of it. False too
   * when the field is about something else by now: nothing of that closes.
   */
  saved(): boolean;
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
  /** The words by now, and where the caret is: a key may have come since this was drawn. */
  const now = useRef({ words, caret });
  /**
   * What the field was last known to have, and the texts it was given since, in their order. Android does not take a
   * text when a key it has not told of yet was typed before that came, and says nothing: the key then comes with the
   * words from before around it, a message that was sent among them. So a text counts as taken once the field tells
   * that its caret is at the end of it, and as dropped when a key comes first. That is told in any case: at once, or
   * when a field that had lost the focus has it again.
   * iOS does not say when it has taken a text, so there it counts as taken at once.
   */
  const field = useRef<{ has: Letter[]; given: Letter[][] }>({ has: words, given: [] });
  const [cuts, setCuts] = useState(0);
  const give = (next: Letter[]) => {
    const { has, given } = field.current;
    const end = textOf(next).length;
    const before = given.at(-1);
    if (Platform.OS !== "android" || !input.current?.isFocused())
      field.current = { has: next, given: [] };
    // The caret stays where it is, and nothing is told of that.
    else if (end === (before ? textOf(before).length : now.current.caret))
      field.current = before
        ? { has, given: [...given.slice(0, -1), next] }
        : { has: next, given: [] };
    else field.current = { has, given: [...given, next] };
  };
  /** Letters leave the field while the keyboard may still be converting them: it is emptied before it gets the rest. */
  const cut = (rest: Letter[]) => {
    setCuts((n) => n + 1);
    if (rest.length > 0) give([]);
  };
  const puts = (next: Letter[]) => {
    give(next);
    now.current = { words: next, caret: textOf(next).length };
  };
  /** What a key made of the field's words, without those that were to have left it. */
  const read = (inField: string): Letter[] => {
    const { has, given } = field.current;
    const { letters, added, removed, caret } = changed(has, inField);
    field.current = { has: letters, given: [] };
    now.current.caret = caret;
    if (given.length === 0) return letters;
    const there = new Set(has);
    const inside = now.current.words.every((letter) => there.has(letter));
    const stays = new Set(inside ? now.current.words : []);
    const gone = new Set(has.filter((letter) => !stays.has(letter)));
    // Words that are gone and were converted or shortened meanwhile are still those words.
    if (removed.length > 0 && removed.every((letter) => gone.has(letter)))
      for (const letter of added) gone.add(letter);
    const rest = letters.filter((letter) => !gone.has(letter));
    const next = inside ? rest : [...now.current.words, ...rest];
    if (gone.size === 0 && inside) return next;
    cut(next);
    give(next);
    return next;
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
    if (field.current.given.length > 0) give(words);
    else field.current.has = words;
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
      const { given } = field.current;
      const taken = given.findIndex((text) => textOf(text).length === next);
      const text = given[taken];
      if (text) field.current = { has: text, given: given.slice(taken + 1) };
      now.current.caret = next;
      setCaret(next);
    },
    put: (next) => stand(lettersOf(next)),
    sent: () => {
      const went = new Set(words);
      const rest =
        shown.current === key ? now.current.words.filter((letter) => !went.has(letter)) : [];
      if (rest.length > 0) cut(rest);
      stand(rest);
    },
    saved: () => {
      if (shown.current !== key) {
        draft.drop(text);
        return false;
      }
      const by = textOf(now.current.words);
      const all = by.trim() === text.trim();
      draft.save(all ? "" : by);
      return all;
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
