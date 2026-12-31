/** From one line to another down the window, in pixels. */
export interface Line {
  top: number;
  bottom: number;
}

/** What is seen of what is around `field`: the window, less what scrolls or cuts off around it (a dialog's body). */
export function seenAround(field: HTMLElement): Line & { scroller: Element | null } {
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
