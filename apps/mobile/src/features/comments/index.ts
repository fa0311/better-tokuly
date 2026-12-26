/**
 * Comments on any subject, one component everywhere in the app (the web has
 * the same names in `apps/web/src/features/comments`):
 *
 *   <CommentThread subject={subject} />                                   // in a page
 *   <CommentsSheet subject={subject} visible={open} onClose={close} />    // over a short, a video, a stream
 *
 * Either is all a screen needs to open at a comment (`?comment=<id>` in its address). One of them a
 * screen: with a thread in the page, its 「コメント」 (`CommentAction`) leads there (`onOpen`).
 */

export { CommentThread, type CommentThreadProps, useCommentsPart } from "./comment-thread";
export { commentKeys } from "./data";
export { CommentsSheet, type CommentsSheetProps } from "./sheet";
