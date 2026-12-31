import { media } from "@tokuly/api";
import type { SurfaceRules } from "../media";

/** What a question, a response to a prompt and an answer take beside their words, as both clients offer it. */
export const ASK_PICTURE = { kinds: ["image"], max: 1 } as const satisfies SurfaceRules;

/**
 * What it is uploaded for. Each pick is an upload of its own: the server refuses a picture that is in use anywhere
 * else (the same upload on two anonymous items would link them).
 */
export const ASK_PICTURE_PURPOSE = media.AssetPurpose.NOTE_IMAGE;

/** The picture an edited answer is sent with: unset keeps the one that is there, empty takes it out. */
export const editedPicture = (
  before: string | undefined,
  now: string | undefined,
): string | undefined => (now === before ? undefined : (now ?? ""));
