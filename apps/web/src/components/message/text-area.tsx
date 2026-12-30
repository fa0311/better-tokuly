import { type KeyboardEvent, useLayoutEffect, useState } from "react";
import { EmojiSuggestBar } from "#/features/emoji/suggest-bar";
import { cn } from "#/lib/cn";
import { isInputMethodKey } from "#/lib/input-method";
import type { ComposerField } from "./field";
import {
  LIST_HEIGHT,
  type ListPlace,
  placeOfList,
  type Suggestion,
  SuggestionList,
} from "./suggestions";

/**
 * A growing text field that completes what is typed: `:` an emoji, `@` and `#` what the room found
 * (`suggestions`).
 */
export function SuggestingTextArea({
  field,
  label,
  placeholder,
  suggestions = [],
  suggestAt = "above",
  rows = 1,
  tallest,
  inputMax,
  invalid,
  readOnly,
  singleLine,
  enterKeyHint,
  onKeyDown,
  onFocus,
  onBlur,
  className,
}: {
  field: ComposerField;
  /** Its name for assistive technology. */
  label: string;
  placeholder?: string;
  suggestions?: Suggestion[];
  /**
   * Which side of the field the list opens on: above at the foot of a screen, below in a page. Where
   * that side is too short for it and the other has more room, it opens there.
   */
  suggestAt?: "above" | "below";
  rows?: number;
  /** How high it grows, in pixels, before it scrolls. */
  tallest: number;
  /** More than this cannot be typed. */
  inputMax?: number;
  invalid?: boolean;
  readOnly?: boolean;
  /** Lines pasted into it become one. */
  singleLine?: boolean;
  enterKeyHint?: "send" | "enter";
  /** A key the list did not take. */
  onKeyDown?(event: KeyboardEvent<HTMLTextAreaElement>): void;
  onFocus?(): void;
  onBlur?(): void;
  className?: string;
}) {
  const { input, text, caret } = field;
  const [chosen, setChosen] = useState(0);
  const active = Math.min(chosen, suggestions.length - 1);

  useLayoutEffect(() => {
    const element = input.current;
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${Math.min(element.scrollHeight, tallest)}px`;
  }, [text, tallest, input]);

  const pick = (suggestion: Suggestion) => {
    field.complete(suggestion.insert);
    setChosen(0);
  };
  const keyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    // While the keyboard is composing Japanese, a key belongs to the conversion.
    if (isInputMethodKey(event)) return;
    const picked = suggestions[active];
    if (picked) {
      const step = { ArrowDown: 1, ArrowUp: suggestions.length - 1 }[event.key];
      if (step !== undefined) setChosen((active + step) % suggestions.length);
      else if ((event.key === "Enter" && !event.shiftKey) || event.key === "Tab") pick(picked);
      else if (event.key === "Escape") field.dismiss();
      else return onKeyDown?.(event);
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    onKeyDown?.(event);
  };
  const offered = suggestions.length > 0;
  const [place, setPlace] = useState<ListPlace>({ at: suggestAt, height: LIST_HEIGHT });
  // Before it is painted: the list is first seen where it stays.
  useLayoutEffect(() => {
    const element = input.current;
    if (!offered || !element) return;
    setPlace(placeOfList(element, element.getBoundingClientRect(), suggestAt));
  }, [offered, suggestAt, input]);
  const sideOf = (at: "above" | "below") => (at === "above" ? "bottom-full mb-2" : "top-full mt-1");

  return (
    <>
      <EmojiSuggestBar
        text={text}
        caret={caret}
        onComplete={field.replace}
        className={cn("absolute inset-x-3 z-30", sideOf(suggestAt))}
      />
      {offered && (
        <SuggestionList
          suggestions={suggestions}
          active={active}
          onActive={setChosen}
          onPick={pick}
          height={place.height}
          className={cn("inset-x-3", sideOf(place.at))}
        />
      )}
      <textarea
        ref={input}
        data-kept={field.kept ? "" : undefined}
        rows={rows}
        value={text}
        maxLength={inputMax}
        placeholder={placeholder}
        aria-label={label}
        aria-invalid={invalid || undefined}
        readOnly={readOnly}
        enterKeyHint={enterKeyHint}
        onChange={(event) => {
          const { value, selectionStart } = event.target;
          field.typed(singleLine ? value.replace(/\n/g, " ") : value, selectionStart);
          setChosen(0);
        }}
        onSelect={(event) => field.moved(event.currentTarget.selectionStart)}
        onKeyDown={keyDown}
        onFocus={onFocus}
        onBlur={onBlur}
        className={className}
      />
    </>
  );
}
