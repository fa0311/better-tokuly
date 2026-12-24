import type { notes } from "@tokuly/api";
import type { PlaceStart } from "@tokuly/core/notes";
import { create } from "zustand";

/** What a new note is written in answer to. */
export interface ComposeContext {
  /** The note being answered. */
  replyTo?: notes.Note;
  /** The note being quoted. */
  quote?: notes.Note;
  /** Text to start from when there is no draft (a hashtag page offers its `#tag`). */
  text?: string;
  /** A link being shared into the note: under the draft if there is one, never left out. */
  share?: string;
  /** The channel to post into (channel notes are public). */
  channelId?: string;
  /** The place it is about: tagged already, and taken off like any other; named there when it has no name. */
  place?: PlaceStart;
}

interface ComposeStore {
  open: boolean;
  context: ComposeContext;
}

/** The one composer of the app: any button, shortcut or card opens it through `openCompose`. */
export const useCompose = create<ComposeStore>(() => ({ open: false, context: {} }));

/** Opens the composer for a new note, a reply or a quote. */
export function openCompose(context: ComposeContext = {}): void {
  useCompose.setState({ open: true, context });
}

export function closeCompose(): void {
  useCompose.setState({ open: false });
}
