import type { common } from "@tokuly/api";
import { Hash } from "lucide-react";
import { type KeyboardEvent, useLayoutEffect, useState } from "react";
import { Avatar } from "#/components/ui/avatar";
import { EmojiSuggestBar } from "#/features/emoji/suggest-bar";
import { cn } from "#/lib/cn";
import { isInputMethodKey } from "#/lib/input-method";
import { useTranslation } from "#/lib/use-translation";
import type { ComposerField } from "./field";

/** One entry of the list that completes an `@` or a `#`. */
export interface Suggestion {
  key: string;
  /** What goes into the text. */
  insert: string;
  label: string;
  detail?: string;
  /** Whose face stands beside it. */
  user?: common.UserSummary;
}

/**
 * A growing text field that completes what is typed: `:` an emoji, `@` and `#` what the room found
 * (`suggestions`). The one list of suggestions of every place where text is written.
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
  /** Which side of the field the list opens on: above at the foot of a screen, below in a page. */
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
  const { t } = useTranslation("common");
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
  const side = suggestAt === "above" ? "bottom-full mb-2" : "top-full mt-1";

  return (
    <>
      <EmojiSuggestBar
        text={text}
        caret={caret}
        onComplete={field.replace}
        className={cn("absolute inset-x-3 z-30", side)}
      />
      {suggestions.length > 0 && (
        <div
          role="listbox"
          aria-label={t("composer.suggestions")}
          className={cn(
            "sticker absolute inset-x-3 z-30 flex max-h-64 flex-col overflow-y-auto rounded-2xl bg-surface p-1.5 sm:right-auto sm:w-72",
            side,
          )}
        >
          {suggestions.map((suggestion, index) => (
            <button
              key={suggestion.key}
              type="button"
              role="option"
              aria-selected={index === active}
              // The caret stays where it is: the field must not lose the focus.
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setChosen(index)}
              onClick={() => pick(suggestion)}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-left",
                index === active && "bg-surface-2",
              )}
            >
              {suggestion.user ? (
                <Avatar user={suggestion.user} size="sm" />
              ) : (
                <span className="grid size-8 shrink-0 place-items-center rounded-[0.6rem] bg-sun text-sm font-black text-[#17122b]">
                  {suggestion.insert.startsWith("#") ? <Hash className="size-4" /> : "@"}
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold">{suggestion.label}</span>
                {suggestion.detail && (
                  <span className="block truncate text-xs text-ink-soft">{suggestion.detail}</span>
                )}
              </span>
            </button>
          ))}
        </div>
      )}
      <textarea
        ref={input}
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
