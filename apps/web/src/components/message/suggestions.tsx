import type { common } from "@tokuly/api";
import { Hash } from "lucide-react";
import {
  type CSSProperties,
  type ReactNode,
  type RefObject,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Avatar } from "#/components/ui/avatar";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";

/** One entry of the list that completes an `@`, a `#` or a `/`. */
export interface Suggestion {
  key: string;
  /** What goes into the text. */
  insert: string;
  label: string;
  detail?: string;
  /** Whose face stands beside it. */
  user?: common.UserSummary;
  /** What stands beside it instead: a mini app's icon. */
  icon?: ReactNode;
  /** Picked, it does this, and nothing goes into the text. */
  onPick?(): void;
}

/** The list of suggestions, at its full height, in pixels. */
const LIST_HEIGHT = 256;

/** Which side of what is written a list opens on, and how high it may be there. */
interface ListPlace {
  at: "above" | "below";
  height: number;
}

interface Line {
  top: number;
  bottom: number;
}

/** What is seen of what is around `field`: the window, less what scrolls or cuts off around it (a dialog's body). */
function seenAround(field: HTMLElement): Line & { scroller: Element | null } {
  let [top, bottom] = [0, window.innerHeight];
  let scroller: Element | null = null;
  for (let around = field.parentElement; around; around = around.parentElement) {
    if (getComputedStyle(around).overflowY === "visible") continue;
    scroller ??= around;
    const box = around.getBoundingClientRect();
    top = Math.max(top, box.top);
    bottom = Math.min(bottom, box.bottom);
  }
  return { top, bottom, scroller: scroller ?? document.scrollingElement };
}

/** Beside `line` (what is being written, in the window), on the side `wanted`, or on the other where only that has room. */
function placeOfList(seen: Line, line: Line, wanted: ListPlace["at"]): ListPlace {
  const room = { above: line.top - seen.top, below: seen.bottom - line.bottom };
  const other = wanted === "above" ? "below" : "above";
  const at = room[wanted] < LIST_HEIGHT && room[other] > room[wanted] ? other : wanted;
  return { at, height: Math.min(LIST_HEIGHT, room[at] - 12) };
}

/**
 * Where the offers for the word that starts at `word` stand beside its line, never behind a keyboard or a
 * dialog's foot. Decided once for each word, before it is painted, and again when the window's height
 * changes under it: a Japanese keyboard grows by its candidates with the first letter. A line that would be
 * out of view then is brought back, so that there is something to stand beside. `from`: how far the
 * line's edge is from the field's top (`below`) or bottom (`above`).
 */
export function useListPlace(
  input: RefObject<HTMLTextAreaElement | null>,
  word: number | undefined,
  lineOf: (field: HTMLTextAreaElement, word: number) => Line,
  wanted: ListPlace["at"],
): ListPlace & { from: number } {
  const [place, setPlace] = useState<ListPlace & { from: number }>({
    at: wanted,
    height: LIST_HEIGHT,
    from: 0,
  });
  const decide = useEffectEvent(() => {
    const field = input.current;
    if (!field || word === undefined) return;
    const seen = seenAround(field);
    const hidden = lineOf(field, word);
    const over = hidden.bottom > seen.bottom ? hidden.bottom - seen.bottom : 0;
    seen.scroller?.scrollBy({
      top: over || Math.min(0, hidden.top - seen.top),
      behavior: "instant",
    });
    const line = lineOf(field, word);
    const box = field.getBoundingClientRect();
    const next = placeOfList(seen, line, wanted);
    setPlace({
      ...next,
      from: next.at === "below" ? line.bottom - box.top : box.bottom - line.top,
    });
  });
  useLayoutEffect(() => {
    if (word === undefined) return;
    decide();
    window.addEventListener("resize", decide);
    return () => window.removeEventListener("resize", decide);
  }, [word]);
  return place;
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
export function caretLine(field: HTMLTextAreaElement, caret: number): Line {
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
  /** How high it may be (`useListPlace`): it scrolls beyond. */
  height: number;
  className?: string;
  style?: CSSProperties;
}) {
  const { t } = useTranslation("common");
  const list = useRef<HTMLDivElement>(null);
  // One the arrow keys reach is seen: the list scrolls, nothing around it.
  useEffect(() => {
    const box = list.current;
    const row = box?.children[active];
    if (!box || !row) return;
    const [seen, line] = [box.getBoundingClientRect(), row.getBoundingClientRect()];
    if (line.bottom > seen.bottom) box.scrollTop += line.bottom - seen.bottom;
    else if (line.top < seen.top) box.scrollTop += line.top - seen.top;
  }, [active]);
  return (
    <div
      ref={list}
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
          {suggestion.icon ??
            (suggestion.user ? (
              <Avatar user={suggestion.user} size="sm" />
            ) : (
              <span className="grid size-8 shrink-0 place-items-center rounded-[0.6rem] bg-sun text-sm font-black text-[#17122b]">
                {suggestion.insert.startsWith("#") ? <Hash className="size-4" /> : "@"}
              </span>
            ))}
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
