/**
 * What the comments feature shares with other features. Every kind of
 * content shows its comments with one component:
 *
 *   <CommentThread subject={{ type: common.SubjectType.NOTE, id: note.id }} />
 *
 * and, for videos, hands it the player so comments can point at moments:
 *
 *   <CommentThread
 *     subject={{ type: common.SubjectType.VIDEO, id: video.id }}
 *     subjectAuthor={{ channel: video.channel }}        // creator badge
 *     video={{ currentTime: () => player.currentTime, seekTo: (seconds) => player.seek(seconds) }}
 *   />
 *
 * Over a stage that keeps playing (a short, a stream, a clip) the same
 * thread rises in a sheet:
 *
 *   <CommentsSheet subject={subject} open={open} onOpenChange={setOpen} />
 *
 * Either opens at the comment the page's address leads to (`?comment=<id>`, from a notification):
 * the page only has to have mounted it.
 *
 * `useHeldCount()` is the number of comments waiting for the signed-in
 * person's review (for a badge next to a link to `/settings/comments`).
 */

export { commentsAt, commentsPart, showComments, useCommentsInAddress } from "./anchor";
export { useHeldCount } from "./api";
export { CommentsSheet, type CommentsSheetProps } from "./sheet";
export { CommentThread, type CommentThreadProps } from "./thread";
export type { CommentVideoBridge } from "./thread-context";
