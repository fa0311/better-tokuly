import { useEffect } from "react";

const ANCHOR = "comments";

/** The part of a page its comments are in: `<div {...commentsPart}>` around the `CommentThread`. */
export const commentsPart = { id: ANCHOR, className: "scroll-mt-20" };

/** Brings the comments of the page at hand into view (its 「コメント」). */
export function showComments(): void {
  document.getElementById(ANCHOR)?.scrollIntoView({ block: "start", behavior: "smooth" });
}

/** The address of the comments on the page at `path`, for a card that shows none itself. */
export const commentsAt = (path: string) => `${path}#${ANCHOR}`;

/** For the page: opened at its comments (`commentsAt`), it starts there once it is drawn. */
export function useCommentsInAddress(): void {
  useEffect(() => {
    if (window.location.hash === `#${ANCHOR}`) showComments();
  }, []);
}
