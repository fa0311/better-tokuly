import type { ResourceLanguage } from "i18next";
import type { EmbedRecording, EmbedStream, EmbedThing } from "#/lib/playable";

/** What the server puts into the page for the code that plays: the page asks for nothing it was given. */
export interface Given {
  thing: EmbedThing;
  /** The title as drawn: the thing's own, or what kind of thing it is. */
  title: string;
  language: string;
  /** The words the player draws, by namespace. */
  words: ResourceLanguage;
  recording?: EmbedRecording;
  /** Set while the stream is on air. */
  stream?: EmbedStream;
}

export const GIVEN_ID = "embed-given";
