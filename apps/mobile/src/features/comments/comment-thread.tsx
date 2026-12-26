import { useContext, useRef } from "react";
import { type Part, Reveal } from "#/components/reveal";
import { CommentsSheet } from "./sheet";
import { Thread, type ThreadProps } from "./thread";

export type CommentThreadProps = Omit<ThreadProps, "layout" | "linked">;

/**
 * The comments of any subject in a page. A page opened at one of them (`?comment=<id>`) shows them
 * in the sheet, at that comment: what stands above the thread is still being read then, and a page
 * scrolled to it would move under the reader.
 */
export function CommentThread({ onLeave, ...thread }: CommentThreadProps) {
  return (
    <>
      <Thread {...thread} onLeave={onLeave} layout="page" />
      <CommentsSheet {...thread} visible={false} onClose={() => {}} />
    </>
  );
}

/**
 * Where a page's comments are, for its 「コメント」: `part` goes on the `View` around the thread, and
 * `show` brings it into view. Used under what scrolls the page (`Page`).
 */
export function useCommentsPart() {
  const part = useRef<Part>(null);
  const reveal = useContext(Reveal);
  return { part, show: () => part.current && reveal(part.current) };
}
