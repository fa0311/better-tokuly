import { compactNumber, formatNumber } from "@tokuly/core/format";
import { type ReactNode, type Ref, useLayoutEffect, useRef, useState } from "react";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";

/**
 * A text on one line that is written smaller where its room is too narrow, never under `smallest`:
 * one too long for that too takes a second line, then ends in "…". Its full size is the one its
 * `className` gives it.
 *
 * A number has a `short` form ("9876.5億"), which stands there when its digits are too long for the
 * smallest size: they are never broken. The pointer and a screen reader say it whole.
 *
 * A label that `wraps` has its two lines from the start: only its longest word has to fit.
 *
 * The web's one way to fit a text to its room, as `FitText` is the app's.
 */
export function FitText({
  as: Tag,
  smallest,
  short,
  said,
  wraps = false,
  className,
  children,
  "data-testid": testId,
}: {
  as: "h1" | "dd" | "p" | "span";
  smallest: number;
  /** Of a number: how it is written where its digits do not fit. */
  short?: ReactNode;
  /** The whole number, for the pointer on its short form. */
  said?: string;
  /** Written on two lines before it is written smaller, and smaller only so that no word is broken. */
  wraps?: boolean;
  className?: string;
  children: ReactNode;
  "data-testid"?: string;
}) {
  const box = useRef<HTMLElement>(null);
  const whole = useRef<HTMLSpanElement>(null);
  const brief = useRef<HTMLSpanElement>(null);
  const [shortened, setShortened] = useState(false);
  const number = short !== undefined;
  useLayoutEffect(() => {
    const line = box.current;
    if (!line || !whole.current) return;
    const words = document.createRange();
    const fit = () => {
      if (!whole.current) return;
      line.style.fontSize = "";
      line.style.lineHeight = "";
      const full = Number.parseFloat(getComputedStyle(line).fontSize);
      if (wraps) {
        const room = line.clientWidth;
        const longestWord = () => {
          line.style.width = "min-content";
          line.style.maxWidth = "none";
          const { width } = line.getBoundingClientRect();
          line.style.width = "";
          line.style.maxWidth = "";
          return width;
        };
        let size = full;
        for (let word = longestWord(); word > room && size > smallest; word = longestWord()) {
          // Half a pixel less at least: a word is not always as much narrower as it is smaller.
          size = Math.max(
            Math.min(Math.floor(((size * room) / word) * 2) / 2, size - 0.5),
            smallest,
          );
          line.style.fontSize = `${size}px`;
        }
        return;
      }
      line.style.whiteSpace = "nowrap";
      // The room is what the whole has: a box that is as wide as its text is narrow around the short form.
      const short = whole.current.className;
      whole.current.className = "";
      const room = line.clientWidth;
      whole.current.className = short;
      const fitting = (part: HTMLElement) => {
        words.selectNodeContents(part);
        return (full * room) / (words.getBoundingClientRect().width || 1);
      };
      let size = fitting(whole.current);
      const tooLong = number && size < smallest;
      // Drawn again before it is seen, and measured again then.
      setShortened(tooLong);
      const shown = (tooLong && brief.current) || whole.current;
      if (shown !== whole.current) size = fitting(shown);
      if (size >= full) return;
      const write = () => {
        // A little less than fits, so that the last letter does too.
        line.style.fontSize = `${Math.max(Math.floor(size * 0.99 * 2) / 2, smallest)}px`;
      };
      write();
      // Not all of it has to be as much narrower as it is smaller (a mark's edge).
      words.selectNodeContents(shown);
      const over = words.getBoundingClientRect().width / room;
      if (over > 1) {
        size /= over;
        write();
      }
      if (size >= smallest || number) return;
      line.style.whiteSpace = "";
      line.style.lineHeight = "1.25";
    };
    fit();
    const resized = new ResizeObserver(fit);
    resized.observe(line);
    // The words may change without this being drawn again (a name that is read).
    const change = new MutationObserver(fit);
    change.observe(line, { childList: true, characterData: true, subtree: true });
    void document.fonts?.ready.then(fit);
    return () => {
      resized.disconnect();
      change.disconnect();
    };
  }, [smallest, number, wraps]);
  return (
    <Tag
      ref={box as Ref<HTMLHeadingElement>}
      title={shortened ? said : undefined}
      data-testid={testId}
      // A size is read back as it is written. With reduced motion every property moves to its value
      // instead, for a hundredth of a millisecond (`look.css`), and the old size would be measured.
      className={cn(
        "line-clamp-2 max-w-full min-w-0 break-words transition-none **:transition-none",
        className,
      )}
    >
      <span ref={whole} className={cn(shortened && "sr-only")}>
        {children}
      </span>
      {shortened && (
        <span ref={brief} aria-hidden>
          {short}
        </span>
      )}
    </Tag>
  );
}

/** A number as `FitText` writes it, with its short form. */
export function FitNumber({
  value,
  before,
  ...text
}: {
  as: "dd" | "p" | "span";
  smallest: number;
  value: number | bigint;
  /** Stands before the number: a coin, "+". */
  before?: ReactNode;
  className?: string;
  "data-testid"?: string;
}) {
  const { i18n } = useTranslation();
  const written = formatNumber(i18n.language, value);
  return (
    <FitText
      {...text}
      short={
        <>
          {before}
          {compactNumber(i18n.language, value)}
        </>
      }
      said={`${typeof before === "string" ? before : ""}${written}`}
    >
      {before}
      {written}
    </FitText>
  );
}
