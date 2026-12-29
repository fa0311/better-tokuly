import type { VoiceRoom, VoiceSession } from "./session";

/**
 * Whether a room's screen has the camera and the shared screen: a call's. The server lets the others'
 * connections send a microphone only.
 */
export const hasPictures = ({ kind }: Pick<VoiceRoom, "kind">): boolean => kind === "call";

/** What the small player says under the room's name; a call says its own line (`callLine`). */
export type SmallLine = "connecting" | "reconnecting" | "micOn" | "talking" | "listening";

/** An open microphone comes before who talks: it is what must not be forgotten while elsewhere. */
export function smallLine(
  { phase, micOn }: Pick<VoiceSession, "phase" | "micOn">,
  talking: boolean,
): SmallLine {
  if (phase !== "connected") return phase;
  if (micOn) return "micOn";
  return talking ? "talking" : "listening";
}

/** What is said before the camera is asked for while talking: what for, and what works without it. */
export const cameraQuestion = (t: (key: string) => string) => ({
  reason: t("voice:cameraWhy"),
  fallback: t("voice:withoutCamera"),
});
