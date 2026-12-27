import type { QueryClient } from "@tanstack/query-core";
import type { notes } from "@tokuly/api";
import { pushInTurn } from "../query";
import { noteAgain, patchNote, withPushedCounters } from "./cache";
import { notesKeys } from "./keys";
import type { TimelineData } from "./timeline";

/**
 * What an app still has to do after a notes event went into the cache:
 * `hint` — something new may belong on top of a timeline (look);
 * `deleted` — the note is gone (hide it wherever it shows);
 * `refresh` — read the note again (`readNoteAgain`: its words, its poll or Tokuly Bot's answer changed, or how far the
 * viewer's counters are from everybody's).
 */
export interface NotesEventEffect {
  hint?: boolean;
  deleted?: string;
  refresh?: string;
}

/** A note as any cached timeline has it, to tell whether a pushed count went up. */
function cachedInTimeline(queryClient: QueryClient, noteId: string): notes.Note | undefined {
  for (const query of queryClient.getQueryCache().findAll({ queryKey: notesKeys.timelines })) {
    const data = query.state.data as TimelineData | undefined;
    for (const page of data?.pages ?? []) {
      for (const entry of page.entries) {
        if (entry.note?.id === noteId) return entry.note;
      }
    }
  }
  return undefined;
}

/**
 * Applies one realtime notes event to the cached notes (counters, link
 * previews) and says what is left for the app. The connection has no event
 * for a friend's new note, so a reply, quote or renote count going up on a
 * note on screen is the hint that a timeline has something new.
 */
export function applyNotesEvent(
  queryClient: QueryClient,
  event: notes.NotesEvent["event"],
): NotesEventEffect {
  switch (event.case) {
    case "countersChanged": {
      const open = event.value;
      const shown = cachedInTimeline(queryClient, open.noteId);
      pushInTurn(queryClient, noteAgain(open.noteId), () =>
        patchNote(queryClient, open.noteId, (note) => withPushedCounters(note, open)),
      );
      const before = shown?.counters;
      const now = shown && withPushedCounters(shown, open).counters;
      const grew =
        before !== undefined &&
        now !== undefined &&
        (now.replyCount > before.replyCount ||
          now.quoteCount > before.quoteCount ||
          now.renoteCount > before.renoteCount);
      return grew ? { hint: true } : {};
    }
    case "noteDeletedId":
      return { deleted: event.value };
    case "pollUpdated":
    case "noteEdited":
      return { refresh: event.value.noteId };
    case "countersOutdatedId":
    case "botAnswerChangedId":
      return { refresh: event.value };
    case "linkPreviewResolved": {
      const { noteId, linkPreview } = event.value;
      patchNote(queryClient, noteId, (note) => ({ ...note, linkPreview }));
      return {};
    }
    default:
      return {};
  }
}

/** Notification kinds that mean a note now belongs in the home or mentions timeline. */
const NOTE_KINDS = new Set(["notes.reply", "notes.quote", "notes.mention", "notes.renote"]);

/** Whether a notification of this kind is a hint for the timelines. */
export const isNoteNotification = (kind: string): boolean => NOTE_KINDS.has(kind);
