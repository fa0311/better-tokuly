import { type QueryClient, useQueryClient } from "@tanstack/react-query";
import { common } from "@tokuly/api";
import { subjectTopic } from "@tokuly/core/engagement";
import {
  applyNotesEvent,
  isNoteNotification,
  readCardAgain as readAgain,
} from "@tokuly/core/notes";
import { followDraftedNotes } from "@tokuly/core/notes/drafted";
import { useEffect } from "react";
import { AppState } from "react-native";
import { useSubjectTopic } from "#/features/engagement/live";
import { useDrafts } from "#/features/session/drafts";
import { cardTopics } from "#/lib/card-topic";
import { realtime } from "#/lib/realtime";
import { loadNote, markNoteDeleted } from "./data";

/**
 * "Something new may belong on top of a timeline": timelines on screen
 * listen and look. The connection has no event for a friend's new note, so
 * the hints come from what it does push (a notification about a note, a
 * reply, quote or renote count going up on a note on screen, the connection
 * opening) and from the app returning to the front.
 */
const hintListeners = new Set<() => void>();

export function onTimelineHint(listener: () => void): () => void {
  hintListeners.add(listener);
  return () => hintListeners.delete(listener);
}

/** Tells every timeline on screen to look (the realtime listener below, and tests). */
export function hintTimelines(): void {
  for (const listener of hintListeners) listener();
}

/** A note is read again (its topic took effect or was refused, a push asks for it), and hidden when it is gone. */
export const readCardAgain = (queryClient: QueryClient, noteId: string): Promise<void> =>
  readAgain(queryClient, loadNote, noteId, (gone) => markNoteDeleted(queryClient, gone));

/** Keeps the cached notes current from the realtime connection while someone is signed in. */
export function useNotesSync(): void {
  const queryClient = useQueryClient();
  useEffect(() => {
    const client = realtime();
    const off = client.onFrame((frame) => {
      const body = frame.body;
      if (body.case === "welcome") {
        // Pushes arrive from `Welcome` on: whatever was posted before it — while a timeline was
        // already loading or on screen, or while the connection was down — was not announced.
        hintTimelines();
        return;
      }
      if (body.case === "notify") {
        const event = body.value.event;
        if (event.case === "received" && isNoteNotification(event.value.notification?.kind ?? ""))
          hintTimelines();
        return;
      }
      if (body.case !== "notes") return;
      const effect = applyNotesEvent(queryClient, body.value.event);
      if (effect.hint) hintTimelines();
      if (effect.deleted) markNoteDeleted(queryClient, effect.deleted);
      if (effect.refresh) void readCardAgain(queryClient, effect.refresh);
    });
    // What was typed over a note goes with it, whatever screen is open when it is deleted.
    const offDrafted = followDraftedNotes({
      connection: client,
      topics: cardTopics,
      topicOf: (noteId) => subjectTopic(common.SubjectType.NOTE, noteId),
      keys: () => Object.keys(useDrafts.getState().texts).reverse(),
      onChange: (listener) => useDrafts.subscribe(listener),
      readAgain: (noteId) => void readCardAgain(queryClient, noteId),
    });
    client.start();
    const state = AppState.addEventListener("change", (next) => {
      if (next === "active") hintTimelines();
    });
    return () => {
      off();
      offDrafted();
      state.remove();
    };
  }, [queryClient]);
}

/**
 * Follows a note's realtime topic while the calling card is mounted, so its
 * counters, edits, poll and deletion arrive live. Several cards may follow
 * the same note. Whenever the topic takes effect (again after a reconnect),
 * or is refused (the viewer may no longer see the note), the note is read
 * again: it may have changed in between (`readNoteAgain`).
 */
export function useNoteTopic(noteId: string, enabled = true): void {
  const queryClient = useQueryClient();
  useSubjectTopic(
    common.SubjectType.NOTE,
    noteId,
    enabled,
    () => void readCardAgain(queryClient, noteId),
  );
}
