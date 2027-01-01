import type { QueryClient } from "@tanstack/react-query";
import { applyNotesEvent, isNoteNotification, recountNotes } from "@tokuly/core/notes";
import { hintTimelines } from "@tokuly/core/notes/hints";
import type { ServerFrame } from "@tokuly/realtime";
import { loadNote, markNoteDeleted, readCardAgain } from "./api";

/** Applies one realtime frame to the cached notes. Returns nothing; unrelated frames are ignored. */
export function applyNotesFrame(queryClient: QueryClient, frame: ServerFrame): void {
  if (frame.body.case === "notify") {
    const event = frame.body.value.event;
    if (event.case === "received" && isNoteNotification(event.value.notification?.kind ?? ""))
      hintTimelines();
    return;
  }
  if (frame.body.case !== "notes") return;
  const effect = applyNotesEvent(queryClient, frame.body.value.event);
  if (effect.hint) hintTimelines();
  if (effect.deleted) markNoteDeleted(effect.deleted);
  // What a reader may see of a poll, the new words, their own counters.
  if (effect.refresh) readCardAgain(queryClient, effect.refresh);
}

/** Whom the viewer sees changed: the numbers of every note held are read again (`recountNotes`). */
export const recountHeldNotes = (queryClient: QueryClient): void =>
  recountNotes(queryClient, loadNote);
