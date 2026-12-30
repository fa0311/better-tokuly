import type { common } from "@tokuly/api";
import { Hash } from "lucide-react";
import type { CSSProperties } from "react";
import { Avatar } from "#/components/ui/avatar";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";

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

/** The list of suggestions, at its full height, in pixels. */
export const LIST_HEIGHT = 256;

/** Which side of what is written a list opens on, and how high it may be there. */
export interface ListPlace {
  at: "above" | "below";
  height: number;
}

/**
 * Where the list goes beside `line` (what is being written, in the window): on the side `wanted`, and
 * where that is too short for it and the other has more room, on that one. It stays within the window
 * and within whatever scrolls or cuts off around `field` (a dialog's body), so it is never behind a
 * keyboard or a dialog's foot.
 */
export function placeOfList(
  field: HTMLElement,
  line: { top: number; bottom: number },
  wanted: ListPlace["at"],
): ListPlace {
  let [top, bottom] = [0, window.innerHeight];
  for (let around = field.parentElement; around; around = around.parentElement) {
    if (getComputedStyle(around).overflowY === "visible") continue;
    const box = around.getBoundingClientRect();
    top = Math.max(top, box.top);
    bottom = Math.min(bottom, box.bottom);
  }
  const room = { above: line.top - top, below: bottom - line.bottom };
  const other = wanted === "above" ? "below" : "above";
  const at = room[wanted] < LIST_HEIGHT && room[other] > room[wanted] ? other : wanted;
  return { at, height: Math.min(LIST_HEIGHT, room[at] - 12) };
}

const COPIED = [
  "boxSizing",
  "width",
  "padding",
  "borderWidth",
  "borderStyle",
  "font",
  "letterSpacing",
  "lineHeight",
  "tabSize",
  "wordBreak",
  "overflowWrap",
] as const;

/**
 * The line of a text area its caret is in, in the window. A text area does not tell: the text up to the
 * caret is laid out once more, unseen, in a box like it.
 */
export function caretLine(
  field: HTMLTextAreaElement,
  caret: number,
): { top: number; bottom: number } {
  const copy = document.createElement("div");
  const style = getComputedStyle(field);
  for (const name of COPIED) copy.style[name] = style[name];
  Object.assign(copy.style, { position: "absolute", visibility: "hidden", whiteSpace: "pre-wrap" });
  copy.textContent = field.value.slice(0, caret);
  const mark = copy.appendChild(document.createElement("span"));
  mark.textContent = "\u200b";
  document.body.append(copy);
  const start = copy.getBoundingClientRect().top;
  const { top, bottom } = mark.getBoundingClientRect();
  copy.remove();
  const from = field.getBoundingClientRect().top - field.scrollTop - start;
  return { top: top + from, bottom: bottom + from };
}

/** The one list of suggestions of every place where text is written. The field keeps the focus. */
export function SuggestionList({
  suggestions,
  active,
  onActive,
  onPick,
  height,
  className,
  style,
}: {
  suggestions: Suggestion[];
  /** The one Enter takes. */
  active: number;
  onActive(index: number): void;
  onPick(suggestion: Suggestion): void;
  /** How high it may be (`placeOfList`): it scrolls beyond. */
  height: number;
  className?: string;
  style?: CSSProperties;
}) {
  const { t } = useTranslation("common");
  return (
    <div
      role="listbox"
      aria-label={t("composer.suggestions")}
      className={cn(
        "sticker absolute z-30 flex flex-col overflow-y-auto overscroll-contain rounded-2xl bg-surface p-1.5 sm:right-auto sm:w-72",
        className,
      )}
      style={{ ...style, maxHeight: height }}
    >
      {suggestions.map((suggestion, index) => (
        // Drawn by hand: a suggestion of the field.
        <button
          key={suggestion.key}
          type="button"
          role="option"
          aria-selected={index === active}
          // The caret stays where it is: the field must not lose the focus.
          onMouseDown={(event) => event.preventDefault()}
          onMouseEnter={() => onActive(index)}
          onClick={() => onPick(suggestion)}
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
  );
}
