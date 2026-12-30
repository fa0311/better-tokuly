import type { engagement } from "@tokuly/api";
import type { Subject } from "../../engagement";

/** Query keys of a subject's comments. They start with `"engagement"`, the domain that serves them. */
export const threadKeys = {
  /** Every subject's thread. */
  threads: ["engagement", "comments", "thread"] as const,
  /** Every sort order of one subject's thread. */
  subject: (subject: Subject) =>
    ["engagement", "comments", "thread", subject.type, subject.id] as const,
  thread: (subject: Subject, sort: engagement.CommentSort) =>
    ["engagement", "comments", "thread", subject.type, subject.id, sort] as const,
  /** The replies of every comment of every subject. */
  replyLists: ["engagement", "comments", "replies"] as const,
  /** The replies of every comment of one subject. */
  repliesOf: (subject: Subject) =>
    ["engagement", "comments", "replies", subject.type, subject.id] as const,
  replies: (subject: Subject, commentId: string) =>
    ["engagement", "comments", "replies", subject.type, subject.id, commentId] as const,
  /** The reader's own comment or reply on its way to a subject (a mutation). */
  writing: (subject: Subject) =>
    ["engagement", "comments", "writing", subject.type, subject.id] as const,
  /** Every comment a link pointed at. */
  focusedAll: ["engagement", "comments", "one"] as const,
  focused: (commentId: string) => ["engagement", "comments", "one", commentId] as const,
};
