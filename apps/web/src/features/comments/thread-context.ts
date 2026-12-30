import type { common } from "@tokuly/api";
import type { Waiting } from "@tokuly/core/comments/thread";
import type { Subject } from "@tokuly/core/engagement";
import type { Place } from "@tokuly/core/keep-place";
import { createContext, useContext } from "react";

/** The player of the video a thread belongs to, so comments can point at moments of it. */
export interface CommentVideoBridge {
  /** Where playback is right now, in seconds. */
  currentTime(): number;
  seekTo(seconds: number): void;
}

/** What every part of one thread needs to know about it. */
export interface ThreadContextValue {
  subject: Subject;
  /** The viewer owns the subject: pin, heart, hide, block. */
  canModerate: boolean;
  /** The subject takes comments now; when it does not, nobody replies or edits (the server would refuse). */
  open: boolean;
  /** The subject's own public author, for the creator badge. */
  subjectAuthor?: common.Author;
  video?: CommentVideoBridge;
  /** The channel new comments are written as unless the person picks another identity. */
  defaultChannelId?: string;
  /** The comments and replies that arrived and are not shown yet, and what shows those under a comment. */
  waiting: Waiting;
  letIn(parentId: string): void;
  /** What is read of the thread, held while what is above it changes. */
  place: Place;
}

export const ThreadContext = createContext<ThreadContextValue | null>(null);

export function useThread(): ThreadContextValue {
  const value = useContext(ThreadContext);
  if (!value) throw new Error("comment parts must be rendered inside <CommentThread>");
  return value;
}
