import { type ComponentProps, useState } from "react";
import { TextInput } from "#/components/sheet-text";
import { BotMentionHint } from "#/features/chat/bot";
import { EmojiSuggestBar } from "#/features/emoji/suggest-bar";
import { useTheme } from "#/lib/theme";
import { ComposeSuggestions } from "./compose-suggestions";

/** The words of a note being written and where the caret is among them. */
export function useNoteWords(start: () => string, onTouched: () => void) {
  const [text, setText] = useState(start);
  const [caret, setCaret] = useState(text.length);
  const write = (next: string, at = next.length) => {
    setText(next);
    setCaret(at);
    onTouched();
  };
  return {
    text,
    caret: Math.min(caret, text.length),
    setCaret,
    write,
    type: (next: string) => {
      setText(next);
      onTouched();
    },
    /** Empties them without counting as written. */
    clear: () => {
      setText("");
      setCaret(0);
    },
    // An emoji goes in where the caret is (a custom one as its `:name:`, between spaces).
    insertEmoji: (code: string) => {
      const at = Math.min(caret, text.length);
      const before = text.slice(0, at);
      const spaced = code.startsWith(":")
        ? `${before && !/\s$/.test(before) ? " " : ""}${code} `
        : code;
      write(before + spaced + text.slice(at), at + spaced.length);
    },
  };
}

export type NoteWordsState = ReturnType<typeof useNoteWords>;

/** The field of the words, with what is suggested while an emoji, a hashtag or a person is typed. */
export function NoteWords({
  words,
  plain = false,
  className,
  ...input
}: Omit<ComponentProps<typeof TextInput>, "value" | "onChangeText" | "onSelectionChange"> & {
  words: NoteWordsState;
  /** Hashtags and people mean nothing in what is written: only emoji are suggested. */
  plain?: boolean;
}) {
  const { colors } = useTheme();
  const { text, caret } = words;
  const complete = (next: { text: string; caret: number }) => words.write(next.text, next.caret);
  return (
    <>
      <TextInput
        value={text}
        multiline
        onChangeText={words.type}
        onSelectionChange={(event) => words.setCaret(event.nativeEvent.selection.end)}
        placeholderTextColor={colors["ink-faint"]}
        textAlignVertical="top"
        className={`text-lg text-ink ${className ?? ""}`}
        {...input}
      />
      <EmojiSuggestBar text={text} caret={caret} onComplete={complete} />
      {!plain && (
        <>
          <ComposeSuggestions text={text} caret={caret} onComplete={complete} />
          {text.includes("@") && <BotMentionHint text={text} />}
        </>
      )}
    </>
  );
}
